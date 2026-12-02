import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/dbConfig.js";

try {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error("Set MONGO_URI and JWT_SECRET before starting the server.");
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
} catch (error) {
  console.error("Server startup failed.", error.name, error.code || "");
  process.exitCode = 1;
  const { default: mongoose } = await import("mongoose");
  await mongoose.disconnect();
}
