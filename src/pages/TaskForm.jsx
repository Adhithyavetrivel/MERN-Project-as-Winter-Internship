import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  Flag,
  Plus,
  RotateCcw,
  UserRound,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { taskSchema } from "../schemas/taskSchema";
import "./TaskForm.css";

const employees = ["John", "Sarah", "David", "Alex"];

const getLocalToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const defaultValues = {
  taskTitle: "",
  description: "",
  assignedEmployee: "",
  priority: "",
  dueDate: "",
  taskStatus: "",
};

function FieldError({ message }) {
  if (!message) return null;
  return <p className="task-error" role="alert">{message}</p>;
}

function TaskForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues,
    mode: "onBlur",
  });

  const onSubmit = (data) => {
    // Task 4/5 requirement: show the complete validated task in DevTools console.
    console.log("New Task Details:", data);
    setSubmitted(true);
    reset(defaultValues);
  };

  const handleReset = () => {
    reset(defaultValues);
    setSubmitted(false);
  };

  return (
    <>
      <Navbar />
      <main className="task-page">
        <div className="task-container">
          <Link to="/" className="task-back-link">
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <header className="task-heading">
            <div className="task-heading-icon">
              <ClipboardList size={26} />
            </div>
            <div>
              <p className="task-eyebrow">WORKSPACE / TASKS</p>
              <h1>Create New Task</h1>
              <p className="task-subtitle">
                Add details, assign an employee and track the task.
              </p>
            </div>
          </header>

          {submitted && (
            <div className="task-success" role="status">
              <CheckCircle2 size={19} />
              Task details were submitted successfully. Check your browser
              console for the submitted data.
            </div>
          )}

          <form className="task-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="task-group">
              <label htmlFor="taskTitle">Task Title <span>*</span></label>
              <div className="task-input">
                <ClipboardList size={18} aria-hidden="true" />
                <input
                  id="taskTitle"
                  type="text"
                  placeholder="e.g. Prepare quarterly project report"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.taskTitle)}
                  {...register("taskTitle")}
                />
              </div>
              <FieldError message={errors.taskTitle?.message} />
            </div>

            <div className="task-group">
              <label htmlFor="description">Description <span>*</span></label>
              <div className="task-input textarea-input">
                <FileText size={18} aria-hidden="true" />
                <textarea
                  id="description"
                  placeholder="Describe the task, expected outcome and any important details..."
                  rows={4}
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
              </div>
              <FieldError message={errors.description?.message} />
            </div>

            <div className="task-row">
              <div className="task-group">
                <label htmlFor="assignedEmployee">
                  Assigned Employee <span>*</span>
                </label>
                <div className="task-input">
                  <UserRound size={18} aria-hidden="true" />
                  <select
                    id="assignedEmployee"
                    aria-invalid={Boolean(errors.assignedEmployee)}
                    {...register("assignedEmployee")}
                  >
                    <option value="">Select employee</option>
                    {employees.map((employee) => (
                      <option key={employee} value={employee}>{employee}</option>
                    ))}
                  </select>
                </div>
                <FieldError message={errors.assignedEmployee?.message} />
              </div>

              <div className="task-group">
                <label htmlFor="priority">Priority <span>*</span></label>
                <div className="task-input">
                  <Flag size={18} aria-hidden="true" />
                  <select
                    id="priority"
                    aria-invalid={Boolean(errors.priority)}
                    {...register("priority")}
                  >
                    <option value="">Select priority</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <FieldError message={errors.priority?.message} />
              </div>
            </div>

            <div className="task-row">
              <div className="task-group">
                <label htmlFor="dueDate">Due Date <span>*</span></label>
                <div className="task-input">
                  <CalendarDays size={18} aria-hidden="true" />
                  <input
                    id="dueDate"
                    type="date"
                    min={getLocalToday()}
                    aria-invalid={Boolean(errors.dueDate)}
                    {...register("dueDate")}
                  />
                </div>
                <FieldError message={errors.dueDate?.message} />
              </div>

              <div className="task-group">
                <label htmlFor="taskStatus">Task Status <span>*</span></label>
                <div className="task-input">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <select
                    id="taskStatus"
                    aria-invalid={Boolean(errors.taskStatus)}
                    {...register("taskStatus")}
                  >
                    <option value="">Select status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <FieldError message={errors.taskStatus?.message} />
              </div>
            </div>

            <p className="task-required-note">
              <span>*</span> All fields are required.
            </p>

            <div className="task-buttons">
              <button type="button" className="reset-btn" onClick={handleReset}>
                <RotateCcw size={17} />
                Reset Form
              </button>
              <button type="submit" className="create-btn" disabled={isSubmitting}>
                <Plus size={19} />
                {isSubmitting ? "Creating..." : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

export default TaskForm;
