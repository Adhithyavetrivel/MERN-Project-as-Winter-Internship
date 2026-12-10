import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api, { apiMessage } from "../services/api";

const required = z.string().trim().min(1, "This field is required.");
const name = required.max(120);
const statuses = ["Planning", "Active", "On Hold", "Completed"];

const definitions = {
  teams: {
    title: "Teams",
    schema: z.object({ name, leader: required, members: z.array(z.string()).default([]) }),
    defaults: { name: "", leader: "", members: [] }
  },
  projects: {
    title: "Projects",
    schema: z.object({
      name, description: required.max(4000), startDate: required, endDate: required,
      manager: required, team: required, status: z.enum(statuses)
    }).refine((values) => values.endDate >= values.startDate, {
      path: ["endDate"], message: "End date must follow the start date."
    }),
    defaults: { name: "", description: "", startDate: "", endDate: "", manager: "", team: "", status: "Planning" }
  }
};

const control = "w-full rounded border border-[#494848] bg-[#171615] p-2";
const button = "rounded border border-[#494848] px-3 py-1 hover:border-[#FF9808]";

function Field({ label, error, children }) {
  return <label className="grid gap-1">{label}{children}{error && <span className="text-red-300">{error.message}</span>}</label>;
}

function Editor({ kind, record, users, teams, user, onSave, onCancel }) {
  const { schema, defaults } = definitions[kind];
  const initial = Object.fromEntries(Object.entries(defaults).map(([key, value]) =>
    [key, /Date$/.test(key) ? record[key]?.slice(0, 10) ?? value : record[key] ?? value]));
  if (user.role === "manager") initial.manager = user._id;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: initial, resolver: zodResolver(schema)
  });
  const active = users.filter((person) => person.active !== false);
  const options = (people) => people.map((person) => <option key={person._id} value={person._id}>{person.name}</option>);

  return (
    <form className="my-4 grid max-w-xl gap-3" onSubmit={handleSubmit(onSave)}>
      <Field label="Name" error={errors.name}><input className={control} {...register("name")} /></Field>
      {kind === "teams" ? <>
        <Field label="Leader" error={errors.leader}>
          <select className={control} {...register("leader")}><option value="">Choose a leader</option>{options(active)}</select>
        </Field>
        <Field label="Members" error={errors.members}>
          <select className={control} multiple {...register("members")}>{options(active)}</select>
        </Field>
      </> : <>
        <Field label="Description" error={errors.description}><textarea className={control} {...register("description")} /></Field>
        <Field label="Start date" error={errors.startDate}><input type="date" className={control} {...register("startDate")} /></Field>
        <Field label="End date" error={errors.endDate}><input type="date" className={control} {...register("endDate")} /></Field>
        {user.role === "admin" && <Field label="Manager" error={errors.manager}>
          <select className={control} {...register("manager")}><option value="">Choose a manager</option>{options(active.filter((person) => ["admin", "manager"].includes(person.role)))}</select>
        </Field>}
        <Field label="Team" error={errors.team}>
          <select className={control} {...register("team")}><option value="">Choose a team</option>{options(teams)}</select>
        </Field>
        <Field label="Status" error={errors.status}>
          <select className={control} {...register("status")}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
        </Field>
      </>}
      <div className="flex gap-2">
        <button className={button} disabled={isSubmitting}>Save</button>
        <button type="button" className={button} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function WorkspaceManagement({ user, users }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [edit, setEdit] = useState(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    const options = { signal: request.signal };
    Promise.all([api.get("/teams", options), api.get("/projects", options)])
      .then(([teams, projects]) => setData({ teams: teams.data, projects: projects.data }))
      .catch((failure) => {
        if (!request.signal.aborted) setError(apiMessage(failure, "Unable to load teams and projects."));
      });
    return () => request.abort();
  }, [revision]);

  async function write(operation, success) {
    setError("");
    setNotice("");
    try {
      await operation();
      setEdit(null);
      setNotice(success);
      setRevision((value) => value + 1);
    } catch (failure) {
      setError(apiMessage(failure, "Unable to save workspace changes."));
    }
  }

  const admin = user.role === "admin";
  return (
    <section id="workspace" className="grid gap-6 rounded-xl border border-[#494848] p-5">
      {error && <p role="alert" className="text-red-300">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {!data && !error && <p role="status">Loading teams and projects…</p>}
      {data && Object.entries(definitions).map(([kind, { title }]) => {
        const canCreate = admin || (kind === "projects" && user.role === "manager");
        return <div key={kind}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold">{title} ({data[kind].length})</h2>
            {canCreate && <button className={button} onClick={() => setEdit({ kind, record: {} })}>Add {kind.slice(0, -1)}</button>}
          </div>
          {kind === "projects" && <p className="mt-1 text-sm text-gray-400">
            {data.projects.filter((project) => project.status === "Active").length} active · {data.projects.filter((project) => project.status === "Completed").length} completed
          </p>}
          {edit?.kind === kind && <Editor key={edit.record._id || "new"} kind={kind} record={edit.record}
            users={users} teams={data.teams} user={user} onCancel={() => setEdit(null)}
            onSave={(values) => write(() => edit.record._id
              ? api.put(`/${kind}/${edit.record._id}`, values) : api.post(`/${kind}`, values), "Saved workspace changes.")} />}
          {!data[kind].length && <p className="mt-3 text-gray-400">No {kind} available.</p>}
          <ul className="grid gap-2">
            {data[kind].map((record) => {
              const canEdit = admin || (canCreate && record.manager === user._id);
              return <li key={record._id} className="mt-2 rounded border border-[#494848] p-3">
                <strong>{record.name}</strong>
                {kind === "projects" ? <>
                  <p>{record.description}</p>
                  <p className="text-sm text-gray-400">{record.status} · {record.progress}% complete · {record.startDate.slice(0, 10)} to {record.endDate.slice(0, 10)}</p>
                </> : <>
                  <p className="text-sm text-gray-400">{record.leaderName && `Leader: ${record.leaderName} · `}{record.members.length} members</p>
                  {!!record.memberNames?.length && <p className="text-sm text-gray-400">{record.memberNames.join(", ")}</p>}
                </>}
                {canEdit && <div className="mt-2 flex gap-2">
                  <button className={button} onClick={() => setEdit({ kind, record })}>Edit</button>
                  <button className={button} onClick={() => {
                    if (window.confirm(`Delete “${record.name}”?`)) {
                      write(() => api.delete(`/${kind}/${record._id}`), "Deleted workspace record.");
                    }
                  }}>Delete</button>
                </div>}
              </li>;
            })}
          </ul>
        </div>;
      })}
    </section>
  );
}
