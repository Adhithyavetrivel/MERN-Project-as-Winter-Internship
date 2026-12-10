import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import api, { apiMessage } from "../services/api";

function merge(items, updates) {
  return [...new Map([...items, ...updates].map((item) => [item._id, item])).values()]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)).slice(0, 30);
}

function ActivityList({ title, items }) {
  return <section>
    <h2 className="text-xl font-bold">{title}</h2>
    {!items.length && <p className="mt-2 text-sm text-gray-400">No recent updates.</p>}
    <ul className="mt-2 max-h-64 space-y-2 overflow-auto" aria-live="polite">
      {items.map((item) => <li key={item._id} className="border-b border-[#494848] pb-2">
        {item.message}
        <time className="block text-sm text-gray-400" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time>
      </li>)}
    </ul>
  </section>;
}

export default function ActivityFeed() {
  const [activity, setActivity] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const request = new AbortController();
    const socket = io(new URL(api.defaults.baseURL, window.location.origin).origin, { withCredentials: true });
    async function load() {
      try {
        const options = { signal: request.signal };
        const [feed, inbox] = await Promise.all([api.get("/activities", options), api.get("/notifications", options)]);
        setActivity((items) => merge(items, feed.data));
        setNotifications((items) => merge(items, inbox.data));
        setError("");
      } catch (failure) {
        if (!request.signal.aborted) setError(apiMessage(failure, "Unable to load recent activity."));
      }
    }
    socket.on("connect", load);
    socket.on("activity", (update) => {
      setActivity((items) => merge(items, [update]));
      if (!update.own) setNotifications((items) => merge(items, [update]));
    });
    socket.on("connect_error", () => setError("Live activity is unavailable."));
    load();
    return () => {
      request.abort();
      socket.disconnect();
    };
  }, []);

  return <div className="grid gap-5 rounded-xl border border-[#494848] p-5 sm:grid-cols-2">
    {error && <p className="text-red-300 sm:col-span-2" role="status">{error}</p>}
    <ActivityList title="Activity feed" items={activity} />
    <ActivityList title="Notifications" items={notifications} />
  </div>;
}
