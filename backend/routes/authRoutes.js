import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { login, logout, me, signup } from "../controllers/authController.js";
import authenticate from "../middleware/authenticate.js";

const router = Router();
const limit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-8", legacyHeaders: false,
  message: { message: "Too many authentication requests. Try again later." }
});
router.post("/register", limit, signup);
router.post("/signup", limit, signup);
router.post("/login", limit, login);
router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;
