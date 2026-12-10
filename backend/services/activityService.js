import Activity from "../model/activity.js";
import Team from "../model/team.js";
import Project from "../model/project.js";
import User from "../model/user.js";

export function userRoom(id) {
  return `user:${id}`;
}

export async function recordActivity(req, { type, message, recipients = [], team, previousTeam, admins, project, includeTeam = true }) {
  try {
    if (!team && project) team = (await Project.findById(project).select("team"))?.team;
    if (team && includeTeam) {
      const group = await Team.findById(team).select("leader members");
      if (group) recipients.push(group.leader, ...group.members);
    }
    if (previousTeam && String(previousTeam) !== String(team)) {
      const group = await Team.findById(previousTeam).select("leader members");
      if (group) recipients.push(group.leader, ...group.members);
    }
    if (admins) recipients.push(...await User.distinct("_id", { role: "admin", active: { $ne: false } }));
    const unique = [...new Set(recipients.filter(Boolean).map(String))].filter((id) => id !== req.user.id);
    const activity = await Activity.create({ type, message, performedBy: req.user.id, targetTeam: team, recipients: unique });
    const payload = { _id: activity.id, type, message, createdAt: activity.createdAt };
    const rooms = unique.map(userRoom);
    if (rooms.length) req.app.locals.io?.to(rooms).emit("activity", payload);
    req.app.locals.io?.to(userRoom(req.user.id)).emit("activity", { ...payload, own: true });
  } catch (error) {
    console.error("Activity recording failed.", error.name, error.code || "");
  }
}
