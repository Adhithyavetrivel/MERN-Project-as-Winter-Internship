import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { apiMessage } from "../services/api";
import { logoutUser } from "../utils/auth";

const panel = "rounded-2xl border border-[#494848] bg-[#171615] p-5 md:p-6";
const button = "inline-flex items-center rounded-lg border border-[#494848] px-3 py-2 text-sm text-[#ECCEA8] hover:border-[#FF9808] disabled:opacity-50";
const field = "mt-1 w-full rounded-lg border border-[#494848] bg-[#111110] p-2 text-[#ECCEA8]";

function UserForm({ user, onSave, onCancel, busy }) {
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget));
      if (!values.password && user) delete values.password;
      onSave(values);
    }}>
      <label>Full name<input className={field} name="name" defaultValue={user?.name} maxLength={120} required /></label>
      <label>Email<input className={field} type="email" name="email" defaultValue={user?.email} maxLength={254} required /></label>
      <label>Organization<input className={field} name="organization" defaultValue={user?.organization} maxLength={150} /></label>
      <label>{user ? "New password (optional)" : "Password"}
        <input className={field} name="password" type="password" autoComplete="new-password" minLength={8} required={!user} />
      </label>
      <div className="flex gap-2">
        <button className={button} disabled={busy}>Save user</button>
        <button className={button} type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState({ tasks: [], users: [], user: null });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    const request = new AbortController();
    const options = { signal: request.signal };
    Promise.all([api.get("/tasks", options), api.get("/users", options), api.get("/auth/me", options)])
      .then(([tasks, users, session]) => setData({ tasks: tasks.data, users: users.data, user: session.data.user }))
      .catch((failure) => {
        if (request.signal.aborted) return;
        if (failure.response?.status === 401) {
          logoutUser();
          navigate("/login");
          return;
        }
        setError(apiMessage(failure, "Unable to load the dashboard."));
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, [navigate, refresh]);

  function reload() {
    setLoading(true);
    setError("");
    setRefresh((value) => value + 1);
  }

  async function mutate(operation) {
    setBusy(true);
    setError("");
    setWarning("");
    try {
      const result = await operation();
      if (result?.data?.warning) setWarning(result.data.warning);
      setEditor(null);
      reload();
    } catch (failure) {
      setError(apiMessage(failure, "Unable to save the change."));
    } finally {
      setBusy(false);
    }
  }

  const admin = data.user?.role === "admin";
  const assignees = new Map(data.users.map((user) => [user._id, user.name]));
  const profileImage = data.user?.profileImage;
  return (
    <main className="min-h-screen bg-[#111110] p-5 text-[#ECCEA8] md:p-10">
      <div className="mx-auto grid max-w-6xl gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">PulseWorks Dashboard</h1>
          <div className="flex gap-2">
            <button className={button} onClick={reload} disabled={loading || busy}>Refresh</button>
            <button className={button} onClick={() => { logoutUser(); navigate("/login"); }}>Log out</button>
          </div>
        </header>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        {warning && <p role="status">{warning}</p>}
        {loading && <p role="status">Loading workspace…</p>}

        {data.user && <section className={panel}>
          <h2 className="mb-3 text-xl font-semibold">My profile</h2>
          <div className="flex flex-wrap items-center gap-4">
            {profileImage && <img className="h-14 w-14 rounded-full object-cover" src={profileImage.secure_url} alt="Your profile" />}
            <span>{data.user.name}</span>
            <label className={button}>
              Upload profile image
              <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => {
                const file = event.target.files[0];
                event.target.value = "";
                if (!file) return;
                const form = new FormData();
                form.append("file", file);
                mutate(() => api.post("/users/me/profile-image", form));
              }} />
            </label>
            {profileImage && <button className={button} disabled={busy} onClick={() =>
              mutate(() => api.delete("/users/me/profile-image"))
            }>Remove image</button>}
          </div>
        </section>}

        <section className={panel}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">Tasks</h2>
            <Link className={button} to="/tasks/new">New task</Link>
          </div>
          <div className="mb-4 flex flex-wrap gap-3 text-sm">
            {["Pending", "In Progress", "Completed"].map((status) => (
              <span className={button} key={status}>{status} · {data.tasks.filter((task) => task.taskStatus === status).length}</span>
            ))}
          </div>
          {!loading && !data.tasks.length && <p>No tasks to display.</p>}
          <ul className="divide-y divide-[#494848]">
            {data.tasks.map((task) => <li key={task._id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0 break-words">
                <h3 className="font-semibold">{task.taskTitle}</h3>
                <p>{task.description}</p>
                <p className="text-sm text-[#c0aa93]">
                  {[assignees.get(task.assignedEmployee) || task.assignedEmployee,
                    task.priority, task.dueDate?.slice(0, 10), task.taskStatus].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <Link className={button} to={`/tasks/${task._id}/edit`}>Edit</Link>
                <button className={button} disabled={busy} onClick={() => {
                  if (window.confirm(`Delete "${task.taskTitle}"?`)) mutate(() => api.delete(`/tasks/${task._id}`));
                }}>Delete</button>
              </div>
            </li>)}
          </ul>
        </section>
        <section className={panel}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">Users</h2>
            {admin && <button className={button} disabled={busy} onClick={() => setEditor({})}>New user</button>}
          </div>
          {editor && <UserForm key={editor._id || "new"} user={editor._id ? editor : null} busy={busy}
            onCancel={() => setEditor(null)}
            onSave={(values) => mutate(() => editor._id ? api.put(`/users/${editor._id}`, values) : api.post("/users", values))}
          />}
          {!loading && !data.users.length && <p>No users to display.</p>}
          <ul className="divide-y divide-[#494848]">
            {data.users.map((user) => <li key={user._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="break-all"><strong>{user.name}</strong><p className="text-sm">{user.email} · {user.role}</p></div>
              {admin && <div className="flex gap-2">
                <button className={button} disabled={busy} onClick={async () => {
                  setError("");
                  try {
                    const { data: selected } = await api.get(`/users/${user._id}`);
                    setEditor(selected);
                  } catch (failure) {
                    setError(apiMessage(failure, "Unable to load the user."));
                  }
                }}>Edit</button>
                {user.role !== "admin" && <button className={button} disabled={busy} onClick={() => {
                  if (window.confirm(`Delete "${user.name}"?`)) mutate(() => api.delete(`/users/${user._id}`));
                }}>Delete</button>}
              </div>}
            </li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
