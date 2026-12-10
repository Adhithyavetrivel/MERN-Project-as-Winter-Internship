import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import { createTaskSchema, taskSchema } from "../schemas/taskSchema";
import api, { apiMessage } from "../services/api";
import "./TaskForm.css";

const defaultValues = {
  taskTitle: "",
  description: "",
  assignedEmployee: "",
  priority: "",
  project: "",
  dueDate: "",
  taskStatus: "",
};

function FieldError({ message }) {
  if (!message) return null;
  return <p className="task-error" role="alert">{message}</p>;
}

function TaskForm({ user }) {
  const statusOnly = !["admin", "manager"].includes(user.role);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const { id } = useParams();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(statusOnly ? taskSchema.pick({ taskStatus: true }) : id ? taskSchema : createTaskSchema),
    defaultValues,
    mode: "onBlur",
  });

  useEffect(() => {
    const request = new AbortController();
    Promise.all([
      statusOnly ? { data: [user] } : api.get("/users/assignees", { signal: request.signal }),
      id ? api.get(`/tasks/${id}`, { signal: request.signal }) : null,
      statusOnly ? { data: [] } : api.get("/projects", { signal: request.signal })
    ]).then(([users, task, availableProjects]) => {
      setProjects(availableProjects.data.filter((project) => user.role === "admin" || project.manager === user._id));
      setEmployees(users.data);
      if (task) {
        setComments(task.data.comments ?? []);
        const values = Object.fromEntries(Object.keys(defaultValues).map((key) => [key, task.data[key] ?? ""]));
        values.dueDate = values.dueDate.slice(0, 10);
        reset(values);
      }
    }).catch((error) => {
      if (!request.signal.aborted) setLoadError(apiMessage(error, "Unable to load task details."));
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, [id, reset, statusOnly, user]);

  async function submitComment(event) {
    event.preventDefault();
    setCommentBusy(true);
    setCommentError("");
    try {
      const { data } = await api.post(`/tasks/${id}/comments`, { message: comment });
      setComments((items) => [...items, data].slice(-100));
      setComment("");
    } catch (error) {
      setCommentError(apiMessage(error, "Unable to post the comment."));
    } finally {
      setCommentBusy(false);
    }
  }

  const onSubmit = async (data) => {
    setSubmitted(false);
    setSaveError("");
    try {
      const payload = data;
      if (id) {
        await api.put(`/tasks/${id}`, payload);
        reset(undefined, { keepValues: true });
      } else {
        await api.post("/tasks", payload);
        reset(defaultValues);
      }
      setSubmitted(true);
    } catch (error) {
      setSaveError(apiMessage(error, "Unable to save the task."));
    }
  };

  const handleReset = () => {
    reset();
    setSubmitted(false);
    setSaveError("");
  };

  return (
    <>
      <Navbar />
      <main className="task-page">
        <div className="task-container">
          <Link to="/dashboard" className="task-back-link">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <header className="task-heading">
            <div className="task-heading-icon">
              <ClipboardList size={26} />
            </div>
            <div>
              <p className="task-eyebrow">WORKSPACE / TASKS</p>
              <h1>{id ? "Edit Task" : "Create New Task"}</h1>
              <p className="task-subtitle">
                Add details, assign an employee and track the task.
              </p>
            </div>
          </header>

          {submitted && (
            <div className="task-success" role="status">
              <CheckCircle2 size={19} />
              Task saved successfully.
            </div>
          )}

          {loading && <p role="status">Loading task form…</p>}
          <FieldError message={loadError || saveError} />
          {!loading && !loadError && <form className="task-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="task-group">
              <label htmlFor="taskTitle">Task Title <span>*</span></label>
              <div className="task-input">
                <ClipboardList size={18} aria-hidden="true" />
                <input
                  id="taskTitle"
                  readOnly={statusOnly}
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
                  readOnly={statusOnly}
                  placeholder="Describe the task, expected outcome and any important details..."
                  rows={4}
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
              </div>
              <FieldError message={errors.description?.message} />
            </div>

            {!statusOnly && <div className="task-group">
              <label htmlFor="project">Project</label>
              <select id="project" className="task-input" {...register("project")}>
                <option value="">No project</option>
                {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
              </select>
            </div>}

            <div className="task-row">
              <div className="task-group">
                <label htmlFor="assignedEmployee">
                  Assigned Employee <span>*</span>
                </label>
                <div className="task-input">
                  <UserRound size={18} aria-hidden="true" />
                  <select
                    id="assignedEmployee"
                    disabled={statusOnly}
                    aria-invalid={Boolean(errors.assignedEmployee)}
                    {...register("assignedEmployee")}
                  >
                    <option value="">Select employee</option>
                    {employees.map((employee) => (
                      <option key={employee._id} value={employee._id}>{employee.name}</option>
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
                    disabled={statusOnly}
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
                    readOnly={statusOnly}
                    type="date"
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
                    <option value="In Review">In Review</option>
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
                {isSubmitting ? "Saving…" : id ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </form>}
          {id && !loading && !loadError && <section className="mt-6">
            <h2>Task comments</h2>
            <ul className="mb-4 space-y-2">
              {comments.map((item) => <li key={item._id} className="whitespace-pre-wrap">{item.message}</li>)}
            </ul>
            <form className="task-form" onSubmit={submitComment}>
              <label htmlFor="task-comment">Add a comment</label>
              <textarea id="task-comment" className="task-input" value={comment} maxLength={2000}
                onChange={(event) => setComment(event.target.value)} required />
              <button className="create-btn" disabled={!comment.trim() || commentBusy}>Post comment</button>
              <FieldError message={commentError} />
            </form>
          </section>}
        </div>
      </main>
    </>
  );
}

export default TaskForm;
