import { fail, readFields, text } from "../middleware/validation.js";
import { summarizeTask } from "../services/aiService.js";

export async function summarize(req, res) {
  const { description } = readFields(req.body, { description: text });
  if (description.length > 4000) fail(400, "Enter a description of up to 4,000 characters.");
  res.json({ summary: await summarizeTask(description) });
}
