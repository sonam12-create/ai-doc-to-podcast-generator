import { chat } from "../llm/llmClient.js";
import { searchDocument } from "../tools/documentTools.js";

const STYLE_GUIDE = {
  professional: "clear, authoritative, and polished — like an expert briefing.",
  educational: "friendly and explanatory — like a great teacher making ideas easy.",
  conversational: "casual and warm — like two smart friends chatting.",
};

export async function executePlan({
  plan,
  style = "educational",
  onSection,
  isCancelled,
}) {
  const styleText = STYLE_GUIDE[style] || STYLE_GUIDE.educational;

  const sections = [];
  const contextPieces = [];
  let sectionsWithContext = 0;

  for (const item of plan) {
    if (isCancelled && isCancelled()) {
      throw new Error("Generation cancelled by user.");
    }

    if (onSection) onSection(item.title);

    const searchResult = await searchDocument(item.title, 3);

    const matches = searchResult?.matches ?? [];
    if (matches.length > 0) sectionsWithContext += 1;
    const context = matches.map((m) => m.text).join("\n\n---\n\n");
    contextPieces.push(context);

    const system = `You are the EXECUTOR agent writing a podcast script.
You write engaging spoken narration in a ${styleText}
Write ONLY the section you are asked for — do not write other sections,
do not add headings, and do not invent facts beyond the provided context.`;

    const user = `Write the podcast narration for this section.

SECTION TITLE: "${item.title}"

RELEVANT CONTEXT FROM THE DOCUMENT:
"""
${context || "(no specific context retrieved — keep this section brief and general)"}
"""

RULES:
- Write natural spoken narration (this will be read aloud).
- Base your content ONLY on the context above.
- Keep it to 2-4 short paragraphs.
- Do NOT include the section title as a heading; just speak.`;

    const sectionText = await chat({ system, user, temperature: 0.7 });

    sections.push({
      step: item.step,
      title: item.title,
      content: sectionText,
    });
  }

  if (plan.length > 0 && sectionsWithContext === 0) {
    throw new Error(
      "RAG retrieval returned no context for any section — the document was not " +
        "indexed before execution. Refusing to generate an ungrounded podcast."
    );
  }

  return {
    sections,
    contextUsed: contextPieces.join("\n\n"),
    sectionsWithContext,
  };
}

export function assembleScript(sections) {
  return sections
    .map((s) => `## ${s.title}\n\n${s.content}`)
    .join("\n\n");
}
