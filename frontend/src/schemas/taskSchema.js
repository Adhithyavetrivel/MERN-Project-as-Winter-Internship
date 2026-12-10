import { z } from "zod";

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const parsed = new Date(`${value}T00:00:00`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === Number(value.slice(0, 4)) &&
    parsed.getMonth() + 1 === Number(value.slice(5, 7)) &&
    parsed.getDate() === Number(value.slice(8, 10))
  );
};

export const taskSchema = z.object({
  taskTitle: z
    .string()
    .trim()
    .min(3, "Task title must contain at least 3 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Task description is required."),
  assignedEmployee: z
    .string()
    .min(1, "Please select an assigned employee."),
  project: z.string().optional(),
  priority: z.enum(["Low", "Medium", "High"], {
    error: "Please select Low, Medium or High priority.",
  }),
  dueDate: z
    .string()
    .min(1, "Please select a due date.")
    .refine(isValidDate, "Please enter a valid due date."),
  taskStatus: z.enum(["Pending", "In Progress", "In Review", "Completed"], {
    error: "Please select a task status.",
  }),
});

export const createTaskSchema = taskSchema.refine(({ dueDate }) => {
  const today = new Date();
  const localDay = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  return !isValidDate(dueDate) || dueDate >= localDay;
}, { path: ["dueDate"], message: "Due date cannot be in the past." });
