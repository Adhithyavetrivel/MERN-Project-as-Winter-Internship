import mongoose from "mongoose";
import User from "../model/user.js";

export default async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: "pulseworksDB" });
  await User.init();
}
