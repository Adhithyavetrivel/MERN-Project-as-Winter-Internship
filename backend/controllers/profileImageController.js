import User from "../model/user.js";
import { destroyImage, uploadImage } from "../config/cloudinaryConfig.js";
import { fail } from "../middleware/validation.js";

async function changeImage(user, profileImage) {
  return User.updateOne({
    _id: user.id,
    "profileImage.public_id": user.profileImage?.public_id ?? null
  }, { $set: { profileImage } }, { runValidators: true });
}

export async function uploadProfileImage(req, res) {
  const { secure_url, public_id } = await uploadImage(req.file);
  const profileImage = { secure_url, public_id };
  try {
    const result = await changeImage(req.user, profileImage);
    if (!result.matchedCount) fail(409, "Profile image changed. Try again.");
  } catch (error) {
    await destroyImage(public_id).catch(() => console.error("Profile image rollback failed", public_id));
    throw error;
  }

  if (req.user.profileImage) {
    try {
      await destroyImage(req.user.profileImage.public_id);
    } catch (error) {
      console.error("Previous profile image cleanup failed", req.user.profileImage.public_id);
      return res.json({ profileImage, warning: error.message });
    }
  }
  res.json({ profileImage });
}

export async function deleteProfileImage(req, res) {
  if (req.user.profileImage) {
    await destroyImage(req.user.profileImage.public_id);
    const result = await changeImage(req.user, null);
    if (!result.matchedCount) fail(409, "Profile image changed. Try again.");
  }
  res.sendStatus(204);
}
