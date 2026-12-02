import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/dbConfig.js";
import User from "../model/user.js";
import { email } from "../middleware/validation.js";

try {
  if (!process.argv[2]) throw new Error("Usage: npm run promote-admin -- <registered-email>");
  const address = email(process.argv[2]);
  await connectDB();
  const { matchedCount } = await User.updateOne({ email: address }, { $set: { role: "admin" } });
  if (!matchedCount) throw new Error("No user with that email exists.");
  console.log("Administrator role granted.");
} catch (error) {
  console.error(error.name === "Error" ? error.message : "Could not grant the administrator role.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
