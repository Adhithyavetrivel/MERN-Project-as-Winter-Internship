
import { useEffect, useState } from "react";
import { logoutUser } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  LayoutDashboard,
  ClipboardList,
  FolderKanban,
  Users,
  Activity,
  Settings,
  LogOut,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
} from "lucide-react"; 

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";


function Dashboard() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const taskStatusData = [
  { name: "Completed", value: 12, color: "#4ade80" },
  { name: "In Progress", value: 4, color: "#FF9808" },
  { name: "Pending", value: 8, color: "#A98585" },
];

const priorityData = [
  { name: "High", tasks: 8 },
  { name: "Medium", tasks: 10 },
  { name: "Low", tasks: 6 },
];

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [usersResponse, postsResponse] = await Promise.all([
        axios.get("https://jsonplaceholder.typicode.com/users"),
        axios.get("https://jsonplaceholder.typicode.com/posts"),
      ]);

      setUsers(usersResponse.data);
      setPosts(postsResponse.data.slice(0, 5));
    } catch (err) {
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = [
    {
      title: "Total Tasks",
      value: "24",
      icon: ClipboardList,
      color: "#FF9808",
    },
    {
      title: "Completed Tasks",
      value: "12",
      icon: CheckCircle2,
      color: "#4ade80",
    },
    {
      title: "Team Members",
      value: users.length,
      icon: Users,
      color: "#ECCEA8",
    },
    {
      title: "Pending Tasks",
      value: "8",
      icon: Clock,
      color: "#A98585",
    },
  ];

  const recentTasks = [
    {
      title: "Design Login Page",
      assigned: "Alex Johnson",
      priority: "High",
      status: "In Progress",
    },
    {
      title: "API Integration",
      assigned: "Sarah Williams",
      priority: "Medium",
      status: "Pending",
    },
    {
      title: "Dashboard UI",
      assigned: "David Smith",
      priority: "High",
      status: "Completed",
    },
    {
      title: "Testing Authentication",
      assigned: "Emily Brown",
      priority: "Low",
      status: "Pending",
    },
  ];

  const statusColor = (status) => {
    if (status === "Completed") return "text-green-400";
    if (status === "In Progress") return "text-orange-400";
    return "text-[#A98585]";
  };

  const priorityColor = (priority) => {
    if (priority === "High") return "text-red-400";
    if (priority === "Medium") return "text-orange-400";
    return "text-green-400";
  };

  return (
    <div className="min-h-screen bg-[#111110] text-[#ECCEA8] flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-[#171615] border-r border-[#494848] p-6">

        <div className="flex items-center gap-3 mb-10">
          <img
            src="/pulseworks-logo.png"
            alt="PulseWorks"
            className="w-10 h-10 object-contain"
          />
          <div>
            <h1 className="font-bold text-lg">
              PulseWorks <span className="text-[#FF9808]">AI</span>
            </h1>
            <p className="text-xs text-gray-400">Enterprise Workspace</p>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <a
            href="/dashboard"
            className="flex items-center gap-3 p-3 rounded-xl bg-[#FF9808]/10 text-[#FF9808]"
          >
            <LayoutDashboard size={18} />
            Dashboard
          </a>

          <a
            href="/tasks/new"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#494848]/40 transition"
          >
            <ClipboardList size={18} />
            My Tasks
          </a>

          <a
            href="#projects"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#494848]/40 transition"
          >
            <FolderKanban size={18} />
            Projects
          </a>

          <a
            href="#team"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#494848]/40 transition"
          >
            <Users size={18} />
            Team Members
          </a>

          <a
            href="#activity"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#494848]/40 transition"
          >
            <Activity size={18} />
            API Data
          </a>

          <a
            href="#settings"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#494848]/40 transition"
          >
            <Settings size={18} />
            Settings
          </a>
        </nav>

        <a
          href="/login"
          className="flex items-center gap-3 p-3 text-red-400 hover:bg-red-400/10 rounded-xl"
        >
          <LogOut size={18} />
          Logout
        </a>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 md:p-10">

        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              Dashboard
            </h1>
            <p className="text-gray-400 mt-2">
              Welcome to your PulseWorks workspace.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 text-red-400 hover:bg-red-400/10 rounded-xl w-full">
              <LogOut size={18} />
              Logout
            </button>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                key={index}
                className="bg-[#171615] border border-[#494848] rounded-2xl p-6 hover:border-[#FF9808]/50 transition"
              >
                <div className="flex justify-between items-center mb-5">
                  <p className="text-gray-400">{stat.title}</p>
                  <Icon size={22} color={stat.color} />
                </div>

                <h2 className="text-3xl font-bold">{stat.value}</h2>
              </div>
            );
          })}
        </section>

{/* Task Analytics */}
<section className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-10">

  {/* Task Status Donut Chart */}
  <div className="bg-[#171615] border border-[#494848] rounded-2xl p-6">
    <h2 className="text-xl font-bold mb-2">
      Task Status Distribution
    </h2>

    <p className="text-sm text-gray-400 mb-6">
      Overview of workspace task progress
    </p>

    <div className="relative h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={taskStatusData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={105}
            paddingAngle={4}
          >
            {taskStatusData.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>

          <Tooltip
            contentStyle={{
              backgroundColor: "#22201e",
              border: "1px solid #494848",
              borderRadius: "12px",
              color: "#ECCEA8",
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-[#ECCEA8]">
          24
        </span>
        <span className="text-sm text-gray-400">
          Total Tasks
        </span>
      </div>
    </div>

    {/* Legend */}
    <div className="flex flex-wrap justify-center gap-5 mt-4">
      {taskStatusData.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: item.color }}
          />

          <span className="text-sm text-gray-400">
            {item.name}
          </span>

          <span className="text-sm font-semibold text-[#ECCEA8]">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  </div>

  {/* Priority Bar Chart */}
  <div className="bg-[#171615] border border-[#494848] rounded-2xl p-6">
    <h2 className="text-xl font-bold mb-2">
      Tasks by Priority
    </h2>

    <p className="text-sm text-gray-400 mb-6">
      Distribution across priority levels
    </p>

    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={priorityData}
          margin={{ top: 10, right: 10, left: -15, bottom: 10 }}
        >
          <CartesianGrid
            stroke="#494848"
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="name"
            stroke="#A98585"
            tick={{ fill: "#ECCEA8" }}
          />

          <YAxis
            stroke="#A98585"
            allowDecimals={false}
            tick={{ fill: "#ECCEA8" }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#22201e",
              border: "1px solid #494848",
              borderRadius: "12px",
              color: "#ECCEA8",
            }}
          />

          <Bar
            dataKey="tasks"
            name="Tasks"
            radius={[8, 8, 0, 0]}
          >
            <Cell fill="#FF9808" />
            <Cell fill="#ECCEA8" />
            <Cell fill="#A98585" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>

</section>


        {/* Recent Tasks */}
        <section className="bg-[#171615] border border-[#494848] rounded-2xl p-6 mb-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Recent Tasks</h2>
            <a
              href="/tasks/new"
              className="text-[#FF9808] text-sm hover:underline"
            >
              + Create Task
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[600px]">
              <thead>
                <tr className="border-b border-[#494848] text-gray-400 text-sm">
                  <th className="pb-4">Task</th>
                  <th className="pb-4">Assigned To</th>
                  <th className="pb-4">Priority</th>
                  <th className="pb-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentTasks.map((task, index) => (
                  <tr
                    key={index}
                    className="border-b border-[#494848]/50 last:border-0"
                  >
                    <td className="py-4 font-medium">{task.title}</td>
                    <td className="py-4 text-gray-400">{task.assigned}</td>
                    <td className={`py-4 ${priorityColor(task.priority)}`}>
                      {task.priority}
                    </td>
                    <td className={`py-4 ${statusColor(task.status)}`}>
                      {task.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* API Data */}
        {loading ? (
          <div className="bg-[#171615] border border-[#494848] rounded-2xl p-10 text-center">
            <RefreshCw className="animate-spin mx-auto mb-3 text-[#FF9808]" />
            <p className="text-gray-400">Loading API data...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-red-400">
            <div className="flex items-center gap-3">
              <AlertCircle />
              <p>{error}</p>
            </div>

            <button
              onClick={fetchData}
              className="mt-4 px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {/* Team Members */}
            <section
              id="team"
              className="bg-[#171615] border border-[#494848] rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-6">Team Members</h2>

              <div className="space-y-4">
                {users.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-4 border-b border-[#494848]/50 pb-4 last:border-0"
                  >
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF9808] to-[#ECCEA8] flex items-center justify-center text-[#171615] font-bold">
                      {user.name.charAt(0)}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-sm text-gray-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Activity */}
            <section
              id="activity"
              className="bg-[#171615] border border-[#494848] rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold mb-6">Recent Activity</h2>

              <div className="space-y-5">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="border-b border-[#494848]/50 pb-4 last:border-0"
                  >
                    <p className="font-semibold text-[#ECCEA8] mb-2">
                      {post.title}
                    </p>

                    <p className="text-sm text-gray-400 line-clamp-2">
                      {post.body}
                    </p>

                    <p className="text-xs text-[#FF9808] mt-2">
                      User ID: {post.userId}
                    </p>
                  </div>
                ))}
              </div>
            </section>

          </div>
        )}

        <footer className="text-center text-gray-500 text-sm mt-10">
          PulseWorks AI • Secure Enterprise Workspace
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
