import { useState } from "react";
import api, { apiMessage } from "../services/api";

export default function TaskSummarizer() {
  const [description, setDescription] = useState("");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSummary("");
    try {
      const { data } = await api.post("/ai/summarize", { description: description.trim() });
      setSummary(data.summary);
    } catch (failure) {
      setError(apiMessage(failure, "Unable to generate a summary."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-[#494848] p-5">
      <h2 className="text-xl font-bold">Task summarizer</h2>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <label htmlFor="summary-description">Task description</label>
        <textarea id="summary-description" className="rounded border border-[#494848] bg-transparent p-2"
          value={description} onChange={(event) => setDescription(event.target.value)}
          maxLength={4000} rows={4} required disabled={busy} />
        <button className="w-fit rounded bg-[#FF9808] px-3 py-2 text-black disabled:opacity-50"
          disabled={busy || !description.trim()}>
          {busy ? "Summarizing…" : "Generate summary"}
        </button>
      </form>
      {error && <p role="alert" className="mt-3 text-red-300">{error}</p>}
      <p aria-live="polite" className="mt-3 whitespace-pre-wrap">{summary}</p>
    </section>
  );
}
