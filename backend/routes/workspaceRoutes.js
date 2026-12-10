import { Router } from "express";
import { projects, teams } from "../controllers/workspaceController.js";
import authenticate, { authorize } from "../middleware/authenticate.js";
import { validateId } from "../middleware/validation.js";

function workspaceRouter(handlers, ...editors) {
  const router = Router();
  const canEdit = authorize(...editors);
  router.use(authenticate);
  router.get("/", handlers.list);
  router.get("/:id", validateId, handlers.get);
  router.post("/", canEdit, handlers.create);
  router.put("/:id", canEdit, validateId, handlers.update);
  router.delete("/:id", canEdit, validateId, handlers.remove);
  return router;
}

export const teamRoutes = workspaceRouter(teams, "admin");
export const projectRoutes = workspaceRouter(projects, "admin", "manager");
