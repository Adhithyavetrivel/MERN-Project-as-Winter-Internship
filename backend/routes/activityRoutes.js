import { Router } from "express";
import Activity from "../model/activity.js";
import authenticate from "../middleware/authenticate.js";

const router = Router();

function recent(req, res, includeOwn) {
  const filter = includeOwn
    ? { $or: [{ recipients: req.user.id }, { performedBy: req.user.id }] }
    : { recipients: req.user.id };
  return Activity.find(filter).select("type message createdAt performedBy")
    .sort({ createdAt: -1, _id: -1 }).limit(30)
    .then((activity) => res.json(activity));
}

router.get("/activities", authenticate, (req, res) => recent(req, res, true));
router.get("/notifications", authenticate, (req, res) => recent(req, res, false));
export default router;
