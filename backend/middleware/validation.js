import mongoose from "mongoose";

export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

export function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) fail(400, "Invalid ID.");
  next();
}

export function readFields(body, fields) {
  if (!body || typeof body !== "object" || Array.isArray(body)) fail(400, "Expected a request body.");
  const values = {};
  for (const [key, value] of Object.entries(body)) {
    if (!Object.hasOwn(fields, key) || typeof value !== "string") {
      fail(400, `Invalid or unsupported field: ${key}.`);
    }
    values[key] = fields[key](value);
  }
  if (!Object.keys(values).length) fail(400, "Provide at least one field.");
  return values;
}

export function text(value) {
  const normalized = value.trim();
  if (!normalized || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(normalized)) {
    fail(400, "Text fields must contain valid text.");
  }
  return normalized;
}

export function email(value) {
  const normalized = text(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(normalized) || normalized.length > 254) {
    fail(400, "Enter a valid email.");
  }
  return normalized;
}

export function password(value) {
  if (value.length < 8 || Buffer.byteLength(value) > 72) {
    fail(400, "Password must contain at least 8 characters and at most 72 bytes.");
  }
  return value;
}
