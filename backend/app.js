import express from "express";
import cors from "cors";
import corsConfig from "./config/corsConfig.js";
import helmetConfig from "./config/helmetConfig.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
app.use(helmetConfig);
app.use(cors(corsConfig));
app.use(express.json());
app.use("/api/employees", employeeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.get("/api/hello", (req, res) => {
  res.json({
    success: true,
    message: "Hello from PulseWorks AI Backend!",
    technology: "Node.js + Express"
  });
});
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use(errorHandler);

export default app;
