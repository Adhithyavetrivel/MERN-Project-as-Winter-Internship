import "dotenv/config";
import { createServer } from "node:http";
import { configureSocket } from "./config/socket.js";
import app from "./app.js";
import connectDB from "./config/dbConfig.js";

try {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error("Set MONGO_URI and JWT_SECRET before starting the server.");
  }
  if (process.env.NODE_ENV === "production") {
    const origin = (process.env.FRONTEND_ORIGIN || process.env.RENDER_EXTERNAL_URL);
    const url = origin ? new URL(origin) : null;
    if (!url || url.protocol !== "https:" || url.origin !== origin) {
      throw new Error("Set FRONTEND_ORIGIN to the exact HTTPS frontend origin.");
    }
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  const server = createServer(app);
  app.locals.io = configureSocket(server);
  server.listen(port, () => console.log(`Server running on port ${port}`));
} catch (error) {
  console.error("Server startup failed.", error.name, error.code || "", error.message.startsWith("Set ") ? error.message : "");
  process.exitCode = 1;
  const { default: mongoose } = await import("mongoose");
  await mongoose.disconnect();
}
