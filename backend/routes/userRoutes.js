import { Router } from "express";
import authenticate, { authorize, requireAdmin } from "../middleware/authenticate.js";
import { validateId } from "../middleware/validation.js";
import { createUser, deleteUser, getUser, listAssignees, listUsers, updateUser } from "../controllers/userController.js";
import { deleteProfileImage, uploadProfileImage } from "../controllers/profileImageController.js";
import profileImageUpload from "../middleware/profileImageUpload.js";

const router = Router();
router.use(authenticate);
router.post("/me/profile-image", profileImageUpload, uploadProfileImage);
router.delete("/me/profile-image", deleteProfileImage);
router.get("/", requireAdmin, listUsers);
router.get("/assignees", authorize("admin", "manager"), listAssignees);
router.get("/:id", requireAdmin, validateId, getUser);
router.post("/", requireAdmin, createUser);
router.put("/:id", requireAdmin, validateId, updateUser);
router.delete("/:id", requireAdmin, validateId, deleteUser);

export default router;
