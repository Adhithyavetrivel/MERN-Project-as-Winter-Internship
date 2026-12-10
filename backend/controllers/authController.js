import User from "../model/user.js";
import bcrypt from "bcryptjs";
import { cookieOptions, sessionCookie, sessionDuration, signSession } from "../config/session.js";
import { email, fail, password, readFields, text } from "../middleware/validation.js";

export const registrationFields = {
  name: text,
  email,
  organization: (value) => value.trim() ? text(value) : "",
  password
};

function session(res, user, remember = true) {
  const options = cookieOptions();
  if (remember) options.maxAge = sessionDuration;
  res.set("Cache-Control", "no-store");
  res.cookie(sessionCookie, signSession(user), options);
  return { user: { ...user.toJSON(), id: user.id } };
}

export function logout(req, res) {
  res.clearCookie(sessionCookie, cookieOptions()).sendStatus(204);
}

export async function signup(req, res) {
  const user = await User.create(readFields(req.body, registrationFields));
  res.status(201).json(session(res, user));
}

export async function login(req, res) {
  const { remember = true, ...body } = req.body ?? {};
  if (typeof remember !== "boolean") fail(400, "Remember must be a boolean.");
  const credentials = readFields(body, { email, password: (value) => value });
  if (!credentials.email || !credentials.password) fail(400, "Email and password are required.");
  const user = await User.findOne({ email: credentials.email }).select("+password");
  if (!user || user.active === false || Buffer.byteLength(credentials.password) > 72 ||
      !await bcrypt.compare(credentials.password, user.password)) {
    fail(401, "Invalid email or password.");
  }
  res.json(session(res, user, remember));
}

export function me(req, res) {
  res.set("Cache-Control", "no-store").json({ user: req.user });
}
