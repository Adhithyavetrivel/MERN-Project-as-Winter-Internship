import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import corsConfig from "./corsConfig.js";
import { resolveSession } from "../middleware/authenticate.js";
import { userRoom } from "../services/activityService.js";
import { sessionCookie } from "./session.js";

export function configureSocket(server) {
  const io = new Server(server, {
    cors: { origin: corsConfig.origin, credentials: true },
    allowRequest(req, callback) {
      corsConfig.origin(req.headers.origin, (error) => callback(null, !error));
    }
  });
  io.engine.use(cookieParser());
  io.use(async (socket, next) => {
    try {
      const token = socket.request.cookies?.[sessionCookie];
      const user = await resolveSession(token);
      socket.data.expiresAt = jwt.decode(token).exp * 1000;
      socket.data.userId = user.id;
      next();
    } catch {
      next(new Error("Authentication required."));
    }
  });
  io.on("connection", (socket) => {
    socket.join(userRoom(socket.data.userId));
    const timeout = setTimeout(() => socket.disconnect(true),
      Math.min(2_147_483_647, Math.max(0, socket.data.expiresAt - Date.now())));
    timeout.unref();
    socket.once("disconnect", () => clearTimeout(timeout));
  });
  return io;
}
