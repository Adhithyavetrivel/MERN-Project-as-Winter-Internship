import { sessionCookie } from "../config/session.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../model/user.js";
import { fail } from "./validation.js";

export async function resolveSession(token) {
  if (!token) fail(401, "Authentication cookie required.");

  let userId;
  try {
    ({ userId } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }));
  } catch {
    fail(401, "Invalid or expired token.");
  }
  if (!mongoose.isObjectIdOrHexString(userId)) fail(401, "Invalid token.");
  const user = await User.findById(userId);
  if (!user || user.active === false) fail(401, "User is unavailable.");
  return user;
}

export default async function authenticate(req, res, next) {
  req.user = await resolveSession(req.cookies?.[sessionCookie]);
  req.role = req.user.role === "member" ? "employee" : req.user.role;
  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.role)) fail(403, "Insufficient permissions.");
    next();
  };
}

export const requireAdmin = authorize("admin");
