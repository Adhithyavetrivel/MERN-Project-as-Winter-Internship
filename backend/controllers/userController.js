import User from "../model/user.js";
import { registrationFields } from "./authController.js";
import { fail, readFields } from "../middleware/validation.js";
import { destroyImage } from "../config/cloudinaryConfig.js";

async function findUser(id) {
  const user = await User.findById(id);
  if (!user) fail(404, "User not found.");
  return user;
}

export async function listUsers(req, res) {
  res.json(await User.find().sort({ name: 1 }));
}

export async function getUser(req, res) {
  res.json(await findUser(req.params.id));
}

export async function createUser(req, res) {
  res.status(201).json(await User.create(readFields(req.body, registrationFields)));
}

export async function updateUser(req, res) {
  const user = await findUser(req.params.id);
  user.set(readFields(req.body, registrationFields));
  res.json(await user.save());
}

export async function deleteUser(req, res) {
  const user = await findUser(req.params.id);
  if (user.role === "admin") fail(403, "Administrator accounts cannot be removed here.");
  const result = await User.deleteOne({ _id: user.id, profileImage: user.profileImage });
  if (!result.deletedCount) fail(409, "User changed. Try again.");
  if (user.profileImage) await destroyImage(user.profileImage.public_id);
  res.sendStatus(204);
}
