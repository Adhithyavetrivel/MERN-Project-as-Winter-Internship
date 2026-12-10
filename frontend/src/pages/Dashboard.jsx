import ActivityFeed from "../components/ActivityFeed";
import WorkspaceManagement from "../components/WorkspaceManagement";
import TaskSummarizer from "../components/TaskSummarizer";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  UserRound,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api, { apiMessage } from "../services/api";
import { logoutUser } from "../utils/auth";

const statuses = [
  { name: "Completed", color: "#4ade80" },
  { name: "In Progress", color: "#FF9808" },
  { name: "In Review", color: "#c4b5fd" },
  { name: "Pending", color: "#A98585" },
];

const priorities = [
  { name: "High", color: "#f87171" },
  { name: "Medium", color: "#FF9808" },
  { name: "Low", color: "#ECCEA8" },
];

const panel = "rounded-2xl border border-[#494848] bg-[#171615] p-5 md:p-6";
const control = "rounded-lg border border-[#494848] bg-[#111110] px-3 py-2 text-sm text-[#ECCEA8] transition hover:border-[#FF9808] disabled:cursor-not-allowed disabled:opacity-50";
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF9808] px-4 py-2.5 text-sm font-semibold text-[#21150a] transition hover:bg-[#ffb64d] disabled:cursor-not-allowed disabled:opacity-50";
const field = "mt-1 w-full rounded-lg border border-[#494848] bg-[#111110] p-2 text-[#ECCEA8] outline-none focus:border-[#FF9808]";

function UserForm({ user, onSave, onCancel, busy }) {
  return (
    <form
      className="grid gap-3 rounded-xl border border-[#494848] bg-[#111110] p-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        if (!values.password && user) delete values.password;
        values.active = values.active === "true";
        onSave(values);
      }}
    >
      <label className="text-sm text-[#c0aa93]">Full name
        <input className={field} name="name" defaultValue={user?.name} maxLength={120} required />
      </label>
      <label className="text-sm text-[#c0aa93]">Email
        <input className={field} type="email" name="email" defaultValue={user?.email} maxLength={254} required />
      </label>
      <label className="text-sm text-[#c0aa93]">Organization
        <input className={field} name="organization" defaultValue={user?.organization} maxLength={150} />
      </label>
      <label className="text-sm text-[#c0aa93]">{user ? "New password (optional)" : "Password"}
        <input className={field} name="password" type="password" autoComplete="new-password" minLength={8} required={!user} />
      </label>
      <label className="text-sm text-[#c0aa93]">Role
        <select className={field} name="role" defaultValue={user?.role === "member" ? "employee" : user?.role ?? "employee"}>
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <label className="text-sm text-[#c0aa93]">Account status
        <select className={field} name="active" defaultValue={String(user?.active !== false)}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </label>
      <div className="flex items-end gap-2 sm:col-span-2">
        <button className={primary} disabled={busy}>Save user</button>
        <button className={control} type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function MetricCard({ title, value, Icon, color, loading }) {
  return (
    <article className={`${panel} transition hover:border-[#FF9808]/50`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm text-gray-400">{title}</p>
        <Icon size={21} color={color} aria-hidden="true" />
      </div>
      <p className="text-3xl font-bold tabular-nums" aria-live="polite">{loading ? "…" : value}</p>
    </article>
  );
}

function TaskAnalytics({ tasks, statusCounts, loading }) {
  const statusData = statuses.map(({ name, color }) => ({
    name,
    value: statusCounts[name],
    color,
  }));
  const priorityData = priorities.map(({ name }) => ({
    name,
    tasks: tasks.filter((task) => task.priority === name).length,
  }));

  return (
    <section aria-label="Task analytics" className="grid gap-5 xl:grid-cols-2">
      <article className={panel}>
        <h2 className="text-xl font-bold">Task Status Distribution</h2>
        <p className="mt-1 text-sm text-gray-400">Overview of workspace task progress</p>
        <div className="relative mt-4 h-[280px]" role="img" aria-label={`Task status distribution: ${statusData.map(({ name, value }) => `${name} ${value}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={105} paddingAngle={4}>
                {statusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "#22201e", border: "1px solid #494848", borderRadius: 12, color: "#ECCEA8" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-[#ECCEA8]">{loading ? "…" : tasks.length}</span>
            <span className="text-sm text-gray-400">Total Tasks</span>
          </div>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {statusData.map((item) => (
            <li key={item.name} className="flex items-center gap-2 text-sm text-gray-400">
              <span className="size-3 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
              {item.name}<strong className="text-[#ECCEA8]">{loading ? "…" : item.value}</strong>
            </li>
          ))}
        </ul>
      </article>

      <article className={panel}>
        <h2 className="text-xl font-bold">Tasks by Priority</h2>
        <p className="mt-1 text-sm text-gray-400">Distribution across priority levels</p>
        <div className="mt-4 h-[320px]" role="img" aria-label={`Tasks by priority: ${priorityData.map(({ name, tasks: count }) => `${name} ${count}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
              <CartesianGrid stroke="#494848" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#A98585" tick={{ fill: "#ECCEA8" }} />
              <YAxis stroke="#A98585" allowDecimals={false} tick={{ fill: "#ECCEA8" }} />
              <Tooltip contentStyle={{ backgroundColor: "#22201e", border: "1px solid #494848", borderRadius: 12, color: "#ECCEA8" }} />
              <Bar dataKey="tasks" name="Tasks" radius={[8, 8, 0, 0]}>
                {priorities.map((item) => <Cell key={item.name} fill={item.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}

function ListControls({ search, setSearch, filter, setFilter, choices, label, page, setPage, total }) {
  const last = Math.max(1, Math.ceil(total / 10));
  return <div className="mb-4 flex flex-wrap items-center gap-2">
    <input className={control} aria-label={`Search ${label}`} placeholder={`Search ${label}`}
      value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
    <select className={control} aria-label={`Filter ${label}`}
      value={filter} onChange={(event) => { setFilter(event.target.value); setPage(1); }}>
      <option value="">All {label}</option>
      {choices.map(([value, caption]) => <option key={value} value={value}>{caption}</option>)}
    </select>
    <button className={control} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
    <span className="text-sm">Page {page} of {last}</span>
    <button className={control} disabled={page >= last} onClick={() => setPage(page + 1)}>Next</button>
  </div>;
}

function Dashboard({ user }) {
  const navigate = useNavigate();
  const [data, setData] = useState({ tasks: [], users: [], user: null });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState(null);
  const [taskSearch, setTaskSearch] = useState("");
  const [taskFilter, setTaskFilter] = useState("");
  const [taskPage, setTaskPage] = useState(1);
  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [userPage, setUserPage] = useState(1);

  useEffect(() => {
    const request = new AbortController();
    const options = { signal: request.signal };
    Promise.all([
      api.get("/tasks", options),
      user.role === "admin" ? api.get("/users", options) : { data: [user] },
      api.get("/auth/me", options),
    ])
      .then(([tasks, users, session]) => {
        setData({ tasks: tasks.data, users: users.data, user: session.data.user });
      })
      .catch((failure) => {
        if (request.signal.aborted) return;
        if (failure.response?.status === 401) {
          navigate("/login");
          return;
        }
        setError(apiMessage(failure, "Unable to load dashboard data. Please try again."));
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, [navigate, refresh, user]);

  const reload = () => {
    setLoading(true);
    setError("");
    setRefresh((value) => value + 1);
  };

  const mutate = async (operation) => {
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
  };

  const canCreate = ["admin", "manager"].includes(user.role);
  const admin = data.user?.role === "admin";
  const assignees = useMemo(() => new Map(data.users.map((user) => [user._id, user.name])), [data.users]);
  const statusCounts = Object.fromEntries(statuses.map(({ name }) => [
    name,
    data.tasks.filter((task) => task.taskStatus === name).length,
  ]));
  const metrics = [
    { title: "Total Tasks", value: data.tasks.length, Icon: ClipboardList, color: "#FF9808" },
    { title: "Completed Tasks", value: statusCounts.Completed, Icon: CheckCircle2, color: "#4ade80" },
    ...(admin ? [
      { title: "Total Users", value: data.users.length, Icon: Users, color: "#ECCEA8" },
      { title: "Active Users", value: data.users.filter((person) => person.active !== false).length, Icon: Users, color: "#ECCEA8" },
    ] : []),
    { title: "Assigned to Me", value: data.tasks.filter((task) => task.assignedEmployee === user._id).length, Icon: UserRound, color: "#ECCEA8" },
    { title: "Overdue Tasks", value: data.tasks.filter((task) => task.taskStatus !== "Completed" && task.dueDate?.slice(0, 10) < new Date().toISOString().slice(0, 10)).length, Icon: Clock3, color: "#f87171" },
    { title: "Pending Tasks", value: statusCounts.Pending, Icon: Clock3, color: "#A98585" },
  ];
  const tasks = useMemo(() => [...data.tasks].sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)), [data.tasks]);

  const filteredTasks = tasks.filter((task) => (!taskFilter || task.taskStatus === taskFilter) &&
    `${task.taskTitle} ${task.description}`.toLowerCase().includes(taskSearch.trim().toLowerCase()));
  const filteredUsers = data.users.filter((person) => (!userFilter || (person.role === "member" ? "employee" : person.role) === userFilter) &&
    `${person.name} ${person.email}`.toLowerCase().includes(userSearch.trim().toLowerCase()));
  const currentTaskPage = Math.min(taskPage, Math.max(1, Math.ceil(filteredTasks.length / 10)));
  const currentUserPage = Math.min(userPage, Math.max(1, Math.ceil(filteredUsers.length / 10)));

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/login");
    } catch (error) {
      setError(apiMessage(error, "Unable to log out. Try again."));
    }
  };

  return (
    <div className="min-h-screen bg-[#111110] text-[#ECCEA8] md:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#494848] bg-[#171615] p-6 md:sticky md:top-0 md:flex md:h-screen">
        <Link to="/" className="mb-10 flex items-center gap-3">
          <img src="/pulseworks-logo.png" alt="" className="size-10 object-contain" />
          <span>
            <span className="block font-bold text-lg text-[#FFF8EF]">PulseWorks <span className="text-[#FF9808]">AI</span></span>
            <span className="block text-xs text-gray-400">Enterprise Workspace</span>
          </span>
        </Link>
        <nav aria-label="Workspace" className="flex-1 space-y-2">
          <a href="#overview" className="flex items-center gap-3 rounded-xl bg-[#FF9808]/10 p-3 text-[#FF9808]">
            <LayoutDashboard size={18} aria-hidden="true" /> Dashboard
          </a>
          <a href="#tasks" className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-[#494848]/40">
            <ClipboardList size={18} aria-hidden="true" /> My Tasks
          </a>
          <a href="#team" className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-[#494848]/40">
            <Users size={18} aria-hidden="true" /> Team Members
          </a>
          <a href="#profile" className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-[#494848]/40">
            <UserRound size={18} aria-hidden="true" /> My Profile
          </a>
        </nav>
        <button onClick={handleLogout} className="flex items-center gap-3 rounded-xl p-3 text-red-400 transition hover:bg-red-400/10">
          <LogOut size={18} aria-hidden="true" /> Log out
        </button>
      </aside>

      <main id="overview" className="min-w-0 flex-1 p-5 md:p-8 xl:p-10">
        <div className="mx-auto grid max-w-7xl gap-6">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-400">Welcome back{data.user?.name ? `, ${data.user.name.split(" ")[0]}` : ""}</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#FFF8EF] md:text-3xl">Dashboard</h1>
              <p className="mt-2 text-sm text-gray-400">Your PulseWorks workspace at a glance.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={`${control} inline-flex items-center gap-2`} onClick={reload} disabled={loading || busy}>
                <RefreshCw size={16} className={loading ? "animate-spin" : ""} aria-hidden="true" /> Refresh
              </button>
              {canCreate && <Link className={primary} to="/tasks/new"><Plus size={18} aria-hidden="true" /> Create Task</Link>}
              <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-400/10 md:hidden">
                <LogOut size={16} aria-hidden="true" /> Log out
              </button>
            </div>
          </header>

          <nav aria-label="Dashboard sections" className="flex gap-2 overflow-x-auto pb-1 md:hidden">
            <a className={control} href="#overview">Overview</a>
            <a className={control} href="#tasks">My Tasks</a>
            <a className={control} href="#team">Team</a>
            <a className={control} href="#profile">Profile</a>
          </nav>

          {error && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
              <span className="flex items-center gap-2"><AlertCircle size={18} aria-hidden="true" />{error}</span>
              <button className="rounded-lg border border-red-400/30 px-3 py-1.5 text-sm hover:bg-red-400/10" onClick={reload} disabled={loading}>Retry</button>
            </div>
          )}
          {warning && <p role="status" className="rounded-xl border border-[#FF9808]/30 bg-[#FF9808]/10 p-4 text-sm">{warning}</p>}
          {loading && <p role="status" className="text-sm text-gray-400">Loading your workspace…</p>}

          <section aria-label="Workspace statistics" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ title, value, Icon, color }) => (
              <MetricCard key={title} title={title} value={value} Icon={Icon} color={color} loading={loading} />
            ))}
          </section>

          <TaskAnalytics tasks={data.tasks} statusCounts={statusCounts} loading={loading} />
          <TaskSummarizer />
          <WorkspaceManagement user={user} users={data.users} />
          <ActivityFeed />

          <section id="tasks" className={`${panel} scroll-mt-5`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Recent Tasks</h2>
                <p className="mt-1 text-sm text-gray-400">Your latest workspace tasks</p>
              </div>
              {canCreate && <Link to="/tasks/new" className="text-sm font-medium text-[#FF9808] hover:underline">+ Create Task</Link>}
            </div>
            <ListControls search={taskSearch} setSearch={setTaskSearch} filter={taskFilter}
              setFilter={setTaskFilter} choices={statuses.map(({ name }) => [name, name])} label="tasks"
              page={currentTaskPage} setPage={setTaskPage} total={filteredTasks.length} />
            {!loading && !filteredTasks.length ? (
              <div className="rounded-xl border border-dashed border-[#494848] p-8 text-center">
                <ClipboardList className="mx-auto mb-3 text-[#A98585]" aria-hidden="true" />
                <p className="font-medium">No tasks yet</p>
                <p className="mt-1 text-sm text-gray-400">Create a task to start tracking work in your workspace.</p>
                {canCreate && <Link to="/tasks/new" className={`${primary} mt-4`}>Create your first task</Link>}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-[#494848] text-sm text-gray-400">
                      <th scope="col" className="pb-3 pr-4 font-medium">Task</th>
                      <th scope="col" className="pb-3 pr-4 font-medium">Assigned To</th>
                      <th scope="col" className="pb-3 pr-4 font-medium">Due Date</th>
                      <th scope="col" className="pb-3 pr-4 font-medium">Priority</th>
                      <th scope="col" className="pb-3 pr-4 font-medium">Status</th>
                      <th scope="col" className="pb-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.slice((currentTaskPage - 1) * 10, currentTaskPage * 10).map((task) => {
                      const status = statuses.find((item) => item.name === task.taskStatus);
                      const priority = priorities.find((item) => item.name === task.priority);
                      return (
                        <tr key={task._id} className="border-b border-[#494848]/50 last:border-0">
                          <td className="max-w-xs py-4 pr-4">
                            <p className="break-words font-semibold text-[#FFF8EF]">{task.taskTitle}</p>
                            <p className="mt-1 line-clamp-2 text-sm text-gray-400">{task.description}</p>
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-300">{assignees.get(task.assignedEmployee) || task.assignedEmployee || "Unassigned"}</td>
                          <td className="whitespace-nowrap py-4 pr-4 text-sm text-gray-300">{task.dueDate?.slice(0, 10) || "—"}</td>
                          <td className="py-4 pr-4 text-sm" style={{ color: priority?.color || "#ECCEA8" }}>{task.priority || "—"}</td>
                          <td className="py-4 pr-4">
                            <span className="whitespace-nowrap rounded-full border px-2.5 py-1 text-xs" style={{ borderColor: status?.color || "#494848", color: status?.color || "#ECCEA8" }}>{task.taskStatus || "—"}</span>
                          </td>
                          <td className="py-4">
                            <div className="flex gap-2">
                              <Link className={control} to={`/tasks/${task._id}/edit`}>Edit</Link>
                              {admin && <button className={`${control} text-red-300`} disabled={busy} onClick={() => {
                                if (window.confirm(`Delete “${task.taskTitle}”?`)) mutate(() => api.delete(`/tasks/${task._id}`));
                              }}>Delete</button>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section id="team" className={`${panel} scroll-mt-5`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Team Members</h2>
                <p className="mt-1 text-sm text-gray-400">People in your PulseWorks workspace</p>
              </div>
              {admin && <button className={primary} disabled={busy} onClick={() => setEditor({})}><Plus size={17} aria-hidden="true" /> Add Member</button>}
            </div>
            {admin && <ListControls search={userSearch} setSearch={setUserSearch} filter={userFilter}
              setFilter={setUserFilter} choices={[["admin", "Admin"], ["manager", "Manager"], ["employee", "Employee"]]}
              label="users" page={currentUserPage} setPage={setUserPage} total={filteredUsers.length} />}
            {editor && <div className="mb-5"><UserForm key={editor._id || "new"} user={editor._id ? editor : null} busy={busy}
              onCancel={() => setEditor(null)}
              onSave={(values) => mutate(() => editor._id ? api.put(`/users/${editor._id}`, values) : api.post("/users", values))}
            /></div>}
            {!loading && !data.users.length ? <p className="text-sm text-gray-400">No team members to display.</p> : (
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredUsers.slice((currentUserPage - 1) * 10, currentUserPage * 10).map((user) => (
                  <li key={user._id} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#494848]/70 bg-[#111110]/60 p-3">
                    {user.profileImage?.secure_url
                      ? <img className="size-11 shrink-0 rounded-full object-cover" src={user.profileImage.secure_url} alt="" />
                      : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#FF9808] to-[#ECCEA8] font-bold text-[#171615]">{user.name?.charAt(0)?.toUpperCase() || "?"}</span>}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#FFF8EF]">{user.name}</p>
                      <p className="truncate text-sm text-gray-400">{user.email}</p>
                      <p className="mt-0.5 text-xs capitalize text-[#A98585]">{user.role}</p>
                    </div>
                    {admin && <div className="flex shrink-0 flex-col gap-1">
                      <button className="text-xs text-[#FF9808] hover:underline" disabled={busy} onClick={async () => {
                        setError("");
                        try {
                          const { data: selected } = await api.get(`/users/${user._id}`);
                          setEditor(selected);
                        } catch (failure) {
                          setError(apiMessage(failure, "Unable to load the user."));
                        }
                      }}>Edit</button>
                      {user.role !== "admin" && <button className="text-xs text-red-300 hover:underline" disabled={busy} onClick={() => {
                        if (window.confirm(`Delete “${user.name}”?`)) mutate(() => api.delete(`/users/${user._id}`));
                      }}>Delete</button>}
                    </div>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {data.user && <section id="profile" className={`${panel} scroll-mt-5`}>
            <h2 className="text-xl font-bold">My Profile</h2>
            <p className="mt-1 text-sm text-gray-400">Your account and profile image</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {data.user.profileImage?.secure_url
                ? <img className="size-14 rounded-full object-cover" src={data.user.profileImage.secure_url} alt="" />
                : <span className="grid size-14 place-items-center rounded-full bg-[#2c231b] text-[#FF9808]"><UserRound size={24} aria-hidden="true" /></span>}
              <div className="mr-auto min-w-0">
                <p className="font-semibold text-[#FFF8EF]">{data.user.name}</p>
                <p className="break-all text-sm text-gray-400">{data.user.email}</p>
              </div>
              <label className={`${control} cursor-pointer`}>
                Upload profile image
                <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  const form = new FormData();
                  form.append("file", file);
                  mutate(() => api.post("/users/me/profile-image", form));
                }} />
              </label>
              {data.user.profileImage?.secure_url && <button className={`${control} text-red-300`} disabled={busy} onClick={() => mutate(() => api.delete("/users/me/profile-image"))}>Remove image</button>}
            </div>
          </section>}

          <footer className="py-2 text-center text-xs text-gray-500">PulseWorks AI · Enterprise Workspace</footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
