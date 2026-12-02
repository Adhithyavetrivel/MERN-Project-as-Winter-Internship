import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2, ClipboardList, Clock3, LayoutDashboard, LogOut, Plus,
  RefreshCw, UserRound, Users
} from "lucide-react";
import api, { apiMessage } from "../services/api";
import { logoutUser } from "../utils/auth";

const panel = "rounded-2xl border border-[#494848] bg-[#171615] p-5 md:p-6";
const button = "inline-flex items-center rounded-lg border border-[#494848] px-3 py-2 text-sm text-[#ECCEA8] hover:border-[#FF9808] disabled:opacity-50";
const field = "mt-1 w-full rounded-lg border border-[#494848] bg-[#111110] p-2 text-[#ECCEA8]";

const primaryButton = "inline-flex items-center gap-2 rounded-lg bg-[#ffad42] px-4 py-2.5 text-sm font-semibold text-[#21150a] hover:bg-[#ffc16f]";
const navigation = [
  ["Overview", "#overview", LayoutDashboard],
  ["Tasks", "#tasks", ClipboardList],
  ["Team", "#team", Users],
  ["My profile", "#profile", UserRound]
];
const statuses = [
  ["Pending", "#b58d91"],
  ["In Progress", "#ffad42"],
  ["Completed", "#77c79a"]
];
const priorities = [
  ["High", "#e48d83"],
  ["Medium", "#ffad42"],
  ["Low", "#77c79a"]
];

function TaskAnalytics({ tasks, statusCounts, loading }) {
  let end = 0;
  const stops = statuses.map(([status, color]) => {
    const start = end;
    end += tasks.length ? statusCounts[status] / tasks.length * 100 : 0;
    return `${color} ${start}% ${end}%`;
  });
  const priorityCounts = priorities.map(([priority]) =>
    tasks.filter((task) => task.priority === priority).length
  );
  const max = Math.max(1, ...priorityCounts);
  const ring = tasks.length ? `conic-gradient(${stops.join(", ")})` : "#39312a";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className={panel} aria-labelledby="status-title">
        <h2 id="status-title" className="text-lg font-semibold">Task status</h2>
        <div className="my-5 grid place-items-center">
          <div className="grid size-36 place-items-center rounded-full" style={{ background: ring }}>
            <div className="grid size-27 content-center justify-items-center rounded-full bg-[#171615]">
              <span className="text-3xl font-bold tabular-nums">{loading ? "…" : tasks.length}</span>
              <span className="text-xs text-[#c0aa93]">Total tasks</span>
            </div>
          </div>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
          {statuses.map(([status, color]) => (
            <li key={status} className="flex items-center gap-2 text-xs text-[#c0aa93]">
              <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
              {status} <strong className="tabular-nums text-[#ECCEA8]">{statusCounts[status]}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section className={panel} aria-labelledby="priority-title">
        <h2 id="priority-title" className="text-lg font-semibold">Tasks by priority</h2>
        <ul className="mt-7 grid gap-5">
          {priorities.map(([priority, color], index) => (
            <li key={priority}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span>{priority}</span><span className="tabular-nums">{priorityCounts[index]}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#39312a]" aria-hidden="true">
                <div className="h-full rounded-full" style={{ width: `${priorityCounts[index] / max * 100}%`, backgroundColor: color }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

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
  const statusCounts = Object.fromEntries(statuses.map(([status]) => [
    status, data.tasks.filter((task) => task.taskStatus === status).length
  ]));
  const metrics = [
    ["Total tasks", data.tasks.length, ClipboardList, "#ffad42"],
    ["Completed", statusCounts.Completed, CheckCircle2, "#77c79a"],
    ["Pending", statusCounts.Pending, Clock3, "#b58d91"],
    ["Team members", data.users.length, Users, "#eccEa8"]
  ];

  return (
    <div className="min-h-screen bg-[#111110] text-[#ECCEA8] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 border-b border-[#39312a] bg-[#171615] px-5 py-4 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0 lg:py-7">
        <Link to="/" className="flex items-center gap-3 self-start font-semibold">
          <img src="/pulseworks-logo.png" className="size-9 object-contain" alt="" />
          <span>PulseWorks <span className="text-[#ffad42]">AI</span></span>
        </Link>
        <nav aria-label="Workspace" className="flex flex-wrap gap-1 lg:mt-5 lg:flex-col">
          {navigation.map(([label, href, Icon]) => (
            <a key={href} href={href} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#c0aa93] hover:bg-[#2c231b] hover:text-[#ffad42] focus-visible:outline-[#ffad42]">
              <Icon size={17} aria-hidden="true" />{label}
            </a>
          ))}
        </nav>
        <button className={`${button} gap-2 self-start lg:mt-auto`} onClick={() => { logoutUser(); navigate("/login"); }}>
          <LogOut size={16} aria-hidden="true" /> Log out
        </button>
      </aside>

      <main id="overview" className="min-w-0 px-5 py-6 sm:px-7 lg:px-9 lg:py-9">
      <div className="mx-auto grid max-w-6xl gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">PulseWorks Dashboard</h1>
          <div className="flex gap-2">
            <button className={`${button} gap-2`} onClick={reload} disabled={loading || busy}>
              <RefreshCw size={16} aria-hidden="true" /> Refresh
            </button>
            <Link className={primaryButton} to="/tasks/new"><Plus size={18} aria-hidden="true" /> New task</Link>
          </div>
        </header>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        {warning && <p role="status">{warning}</p>}
        {loading && <p role="status">Loading workspace…</p>}

        <section aria-label="Workspace totals" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {metrics.map(([label, value, Icon, color]) => (
            <div key={label} className={panel}>
              <div className="mb-3 flex items-center justify-between gap-2 text-sm text-[#c0aa93]">
                <span>{label}</span><Icon size={19} color={color} aria-hidden="true" />
              </div>
              <p className="text-3xl font-semibold tabular-nums">{loading ? "…" : value}</p>
            </div>
          ))}
        </section>
        <TaskAnalytics tasks={data.tasks} statusCounts={statusCounts} loading={loading} />
        <section id="tasks" className={panel}>
          <h2 className="mb-4 text-xl font-semibold">Tasks</h2>
          {!loading && !data.tasks.length && <p className="text-[#c0aa93]">{error ? "Task data is unavailable." : "No tasks yet. Use New task to create your first one."}</p>}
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
        <section id="team" className={panel}>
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
        {data.user && <section id="profile" className={panel}>
          <h2 className="mb-3 text-xl font-semibold">My profile</h2>
          <div className="flex flex-wrap items-center gap-4">
            {profileImage
              ? <img className="size-12 rounded-full object-cover" src={profileImage.secure_url} alt="" />
              : <div className="grid size-12 place-items-center rounded-full bg-[#2c231b] text-[#ffad42]"><UserRound size={22} aria-hidden="true" /></div>}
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

      </div>
      </main>
    </div>
  );
}

export default Dashboard;
