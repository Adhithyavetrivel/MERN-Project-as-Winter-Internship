
import express from "express";

import {
  getEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee
} from "../controllers/employeeController.js";

const router = express.Router();

// GET - Fetch all employees
router.get("/", getEmployees);

// POST - Add employee
router.post("/", addEmployee);

// PUT - Update employee
router.put("/:id", updateEmployee);

// DELETE - Delete employee
router.delete("/:id", deleteEmployee);

export default router;
