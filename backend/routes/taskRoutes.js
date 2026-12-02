import { Router } from "express";
import authenticate from "../middleware/authenticate.js";
import { validateId } from "../middleware/validation.js";
import { secureUpload } from "../middleware/uploadMiddleware.js";
import { createTask, deleteTask, getTask, listTasks, updateTask } from "../controllers/taskController.js";

const router = Router();
router.use(authenticate);
router.get("/", listTasks);
router.get("/:id", validateId, getTask);
router.post("/", secureUpload, createTask);
router.put("/:id", validateId, updateTask);
router.delete("/:id", validateId, deleteTask);

export default router;
