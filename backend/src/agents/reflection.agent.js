import { chat } from "../llm/llmClient.js";

export async function reflectOnScript({ script, context }) {
  const system = `You are the REFLECTION agent — a strict but constructive editor.
You fact-check a podcast script against the SOURCE CONTEXT it was built from.
Your goals:
1. Remove or rewrite any claim NOT supported by the source context (hallucinations).
2. Keep everything that IS supported.
3. Improve clarity, flow, and spoken readability.
4. Preserve the section structure (## headings).
You return the corrected, final, ready-to-narrate transcript.`;

  const user = `Review and correct the following podcast script.

SOURCE CONTEXT (the ground truth — the only facts allowed):
"""
${context || "(no context available)"}
"""

DRAFT PODCAST SCRIPT:
"""
${script}
"""

TASK:
- Rewrite the script so every factual statement is supported by the SOURCE CONTEXT.
- If something in the draft is not supported, either remove it or soften it to a general statement.
- Improve clarity and natural spoken flow.
- Keep the "## Section Title" headings.

OUTPUT FORMAT (JSON ONLY, no markdown fences):
{
  "notes": "2-3 sentences on what you changed and why.",
  "finalScript": "the full corrected transcript with ## headings"
}`;

  const raw = await chat({ system, user, temperature: 0.3 });

  return parseReflection(raw, script);
}

function parseReflection(raw, originalScript) {
  try {
    let text = raw.replace(/```json/gi, "").replace(/```/g, "").trim();

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end !== -1) {
      text = text.slice(start, end + 1);
    }

    const parsed = JSON.parse(text);
    return {
      finalScript: parsed.finalScript?.trim() || originalScript,
      notes: parsed.notes?.trim() || "No notes provided.",
    };
  } catch {
    return {
      finalScript: originalScript,
      notes: "Reflection could not be parsed; kept the original draft.",
    };
  }
}
