import jwt from "jsonwebtoken";

export const sessionCookie = "pulseworks_session";
export const sessionDuration = 7 * 24 * 60 * 60 * 1000;

export function cookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: secure && process.env.COOKIE_CROSS_SITE === "true" ? "none" : "lax",
    path: "/"
  };
}

export function signSession(user) {
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    algorithm: "HS256", expiresIn: sessionDuration / 1000
  });
}
