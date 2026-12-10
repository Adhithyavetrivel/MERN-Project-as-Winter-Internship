import { Router } from "express";
import authenticate, { authorize, requireAdmin } from "../middleware/authenticate.js";
import { validateId } from "../middleware/validation.js";
import { secureUpload } from "../middleware/uploadMiddleware.js";
import { addTaskComment, createTask, deleteTask, getTask, listTasks, updateTask } from "../controllers/taskController.js";

const router = Router();
router.use(authenticate);
router.get("/", listTasks);
router.get("/:id", validateId, getTask);
router.post("/", authorize("admin", "manager"), secureUpload, createTask);
router.post("/:id/comments", validateId, addTaskComment);
router.put("/:id", validateId, updateTask);
router.delete("/:id", requireAdmin, validateId, deleteTask);

export default router;
