import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import authenticate from "../middleware/authenticate.js";
import { summarize } from "../controllers/aiController.js";

const router = Router();
router.post("/summarize", authenticate, rateLimit({
  windowMs: 60_000,
  limit: 5,
  keyGenerator: (req) => req.user.id,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many summary requests. Wait a minute and try again." }
}), summarize);

export default router;
