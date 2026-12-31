import { chat } from "../llm/llmClient.js";

const LENGTH_TO_SECTIONS = {
  short: "3 to 4",
  medium: "6 to 7",
  long: "8 to 10",
};

export async function planPodcast({ documentSummary, style = "educational", length = "medium" }) {
  const sectionCount = LENGTH_TO_SECTIONS[length] || LENGTH_TO_SECTIONS.medium;

  const system = `You are a PLANNER agent for a podcast generator.
Your ONLY job is to output a structured outline (the execution plan).
You MUST NOT write any podcast content, narration, or scripts.
You output ONLY a JSON array of sections.`;

  const user = `Create a podcast outline based on this document summary.

DOCUMENT SUMMARY:
"""
${documentSummary}
"""

REQUIREMENTS:
- Style of podcast: ${style}
- Produce ${sectionCount} sections.
- The first section should introduce the topic.
- The last section should be a conclusion/wrap-up.
- Section titles must be specific to THIS document, not generic.

OUTPUT FORMAT (JSON ONLY, no markdown, no explanation):
[
  { "step": 1, "title": "..." },
  { "step": 2, "title": "..." }
]`;

  const raw = await chat({ system, user, temperature: 0.4 });

  return parsePlan(raw);
}

function parsePlan(raw) {
  try {
    let text = raw.replace(/```json/gi, "").replace(/```/g, "").trim();

    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start !== -1 && end !== -1) {
      text = text.slice(start, end + 1);
    }

    const plan = JSON.parse(text);

    return plan
      .filter((item) => item && item.title)
      .map((item, i) => ({
        step: item.step ?? i + 1,
        title: String(item.title).trim(),
      }));
  } catch {
    return [
      { step: 1, title: "Introduction" },
      { step: 2, title: "Main Concepts" },
      { step: 3, title: "Key Details" },
      { step: 4, title: "Conclusion" },
    ];
  }
}
