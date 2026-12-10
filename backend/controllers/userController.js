import { enumFilter, listRecords, searchFilter } from "../services/listQuery.js";
import { recordActivity, userRoom } from "../services/activityService.js";
import User from "../model/user.js";
import { registrationFields } from "./authController.js";
import { fail, readFields } from "../middleware/validation.js";
import { destroyImage } from "../config/cloudinaryConfig.js";

async function findUser(id) {
  const user = await User.findById(id);
  if (!user) fail(404, "User not found.");
  return user;
}

export async function listAssignees(req, res) {
  res.json(await User.find({ active: { $ne: false }, role: { $in: ["employee", "member"] } })
    .select("name").sort({ name: 1 }));
}

function userFields(body) {
  const { active, ...fields } = body ?? {};
  const values = Object.keys(fields).length ? readFields(fields, {
    ...registrationFields,
    role(value) {
      if (!["admin", "manager", "employee"].includes(value)) fail(400, "Invalid role.");
      return value;
    }
  }) : {};
  if (active !== undefined) {
    if (typeof active !== "boolean") fail(400, "Active must be a boolean.");
    values.active = active;
  }
  if (!Object.keys(values).length) fail(400, "Provide at least one field.");
  return values;
}

export async function listUsers(req, res) {
  const { search, role, active } = req.query;
  const roleFilter = enumFilter(role, ["admin", "manager", "employee"], "role");
  if (role === "employee") roleFilter.role = { $in: ["employee", "member"] };
  const activeFilter = enumFilter(active, ["true", "false"], "active");
  if (active === "true") activeFilter.active = { $ne: false };
  if (active === "false") activeFilter.active = false;
  return listRecords(req, res, User, { ...searchFilter(search, ["name", "email"]), ...roleFilter, ...activeFilter }, { name: 1 });
}

export async function getUser(req, res) {
  res.json(await findUser(req.params.id));
}

export async function createUser(req, res) {
  const user = await User.create(userFields(req.body));
  await recordActivity(req, { type: "user.created", message: `User created: ${user.name}`, admins: true });
  res.status(201).json(user);
}

export async function updateUser(req, res) {
  const user = await findUser(req.params.id);
  const values = userFields(req.body);
  if (user.id === req.user.id && (values.active === false || (values.role && values.role !== "admin"))) {
    fail(403, "You cannot deactivate or demote your own account.");
  }
  const changedActive = values.active !== undefined && values.active !== user.active;
  user.set(values);
  await user.save();
  if (changedActive && !user.active) req.app.locals.io?.in(userRoom(user.id)).disconnectSockets(true);
  const action = changedActive ? (user.active ? "activated" : "deactivated") : "updated";
  await recordActivity(req, { type: `user.${action}`, message: `User ${action}: ${user.name}`, admins: true });
  res.json(user);
}

export async function deleteUser(req, res) {
  const user = await findUser(req.params.id);
  if (user.role === "admin") fail(403, "Administrator accounts cannot be removed here.");
  const result = await User.deleteOne({ _id: user.id, profileImage: user.profileImage });
  if (!result.deletedCount) fail(409, "User changed. Try again.");
  req.app.locals.io?.in(userRoom(user.id)).disconnectSockets(true);
  if (user.profileImage) await destroyImage(user.profileImage.public_id);
  res.sendStatus(204);
}
