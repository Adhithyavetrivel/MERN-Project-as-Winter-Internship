import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/dbConfig.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Test API
app.use("/api/employees", employeeRoutes);
app.use("/api/auth", authRoutes);
app.get("/api/hello", (req, res) => {
  res.json({
    success: true,
    message: "Hello from PulseWorks AI Backend!",
    technology: "Node.js + Express"
  });
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
