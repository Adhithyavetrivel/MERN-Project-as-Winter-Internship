import { fail } from "../middleware/validation.js";

export function searchFilter(value, fields) {
  if (value === undefined || value === "") return {};
  if (typeof value !== "string" || value.length > 120) fail(400, "Invalid search.");
  const escaped = value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escaped ? { $or: fields.map((field) => ({ [field]: new RegExp(escaped, "i") })) } : {};
}

export function enumFilter(value, values, field) {
  if (value === undefined || value === "") return {};
  if (!values.includes(value)) fail(400, `Invalid ${field} filter.`);
  return { [field]: value };
}

export async function listRecords(req, res, model, filter, sort) {
  const { page, limit } = req.query;
  const query = model.find(filter).sort({ ...sort, _id: 1 });
  if (page === undefined && limit === undefined) return res.json(await query);
  const pageNumber = Number(page ?? 1);
  const pageSize = Number(limit ?? 20);
  if (!Number.isSafeInteger(pageNumber) || pageNumber < 1 || pageNumber > 10000 ||
      !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) fail(400, "Invalid pagination.");
  const [records, total] = await Promise.all([
    query.skip((pageNumber - 1) * pageSize).limit(pageSize),
    model.countDocuments(filter)
  ]);
  return res.json({ records, total, page: pageNumber, limit: pageSize });
}
