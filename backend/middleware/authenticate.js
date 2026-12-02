import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../model/user.js";
import { fail } from "./validation.js";

export default async function authenticate(req, res, next) {
  const token = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) fail(401, "Bearer token required.");

  let userId;
  try {
    ({ userId } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }));
  } catch {
    fail(401, "Invalid or expired token.");
  }
  if (!mongoose.isObjectIdOrHexString(userId)) fail(401, "Invalid token.");
  req.user = await User.findById(userId);
  if (!req.user) fail(401, "User no longer exists.");
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") fail(403, "Administrator access required.");
  next();
}
