import User from "../model/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { email, fail, password, readFields, text } from "../middleware/validation.js";

export const registrationFields = {
  name: text,
  email,
  organization: (value) => value.trim() ? text(value) : "",
  password
};

function session(user) {
  return {
    token: jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      algorithm: "HS256", expiresIn: "7d"
    }),
    user: { ...user.toJSON(), id: user.id }
  };
}

export async function signup(req, res) {
  const user = await User.create(readFields(req.body, registrationFields));
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const credentials = readFields(req.body, { email, password: (value) => value });
  if (!credentials.email || !credentials.password) fail(400, "Email and password are required.");
  const user = await User.findOne({ email: credentials.email }).select("+password");
  if (!user || Buffer.byteLength(credentials.password) > 72 ||
      !await bcrypt.compare(credentials.password, user.password)) {
    fail(401, "Invalid email or password.");
  }
  res.json(session(user));
}

export function me(req, res) {
  res.json({ user: req.user });
}
