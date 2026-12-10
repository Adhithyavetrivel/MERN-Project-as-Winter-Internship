import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import authenticate, { requireAdmin } from "./middleware/authenticate.js";
import express from "express";
import cors from "cors";
import corsConfig from "./config/corsConfig.js";
import helmetConfig from "./config/helmetConfig.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { teamRoutes, projectRoutes } from "./routes/workspaceRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(helmetConfig);
app.use(cors(corsConfig));
app.use(express.json());
app.use(cookieParser());
app.use("/api/employees", authenticate, requireAdmin, employeeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", activityRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.get("/api/hello", (req, res) => {
  res.json({
    success: true,
    message: "Hello from PulseWorks AI Backend!",
    technology: "Node.js + Express"
  });
});
if (process.env.SERVE_FRONTEND === "true") {
  const directory = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
  app.use(express.static(directory));
  app.get(/^\/(?!api(?:\/|$)).*/, (req, res) => res.sendFile("index.html", { root: directory }));
}
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use(errorHandler);

export default app;
