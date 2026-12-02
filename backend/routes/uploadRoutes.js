
import express from "express";
import { secureUpload } from "../middleware/uploadMiddleware.js";
import { uploadFile } from "../controllers/uploadController.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router();

router.post("/", authenticate, secureUpload, uploadFile);

export default router;
