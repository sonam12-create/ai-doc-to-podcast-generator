import { FiCheck, FiX, FiActivity } from "react-icons/fi";
import { ImSpinner8 } from "react-icons/im";

const STAGES = [
  { id: "upload", label: "Upload" },
  { id: "extract", label: "Extract Text" },
  { id: "chunk", label: "Chunking" },
  { id: "embed", label: "Embeddings" },
  { id: "retriever", label: "Retriever" },
  { id: "planner", label: "Planner Agent" },
  { id: "executor", label: "Executor Agent" },
  { id: "reflection", label: "Reflection Agent" },
  { id: "tts", label: "Text-To-Speech" },
  { id: "done", label: "Podcast Ready" },
];

function StageIcon({ state }) {
  if (state === "completed")
    return (
      <span className="text-green-400">
        <FiCheck size={18} />
      </span>
    );
  if (state === "running")
    return (
      <span className="text-brand-400 animate-spin">
        <ImSpinner8 size={16} />
      </span>
    );
  if (state === "error")
    return (
      <span className="text-red-400">
        <FiX size={18} />
      </span>
    );
  return <span className="block w-3 h-3 rounded-full bg-ink-600" />;
}

export default function PipelineVisualizer({ stages }) {
  return (
    <div className="card p-6 animate-fadeIn">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-brand-600/15 text-brand-400">
          <FiActivity size={15} />
        </span>
        <h2 className="font-semibold">Agentic AI Pipeline</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {STAGES.map((stage) => {
          const state = stages?.[stage.id] || "waiting";
          const active = state === "running";
          const done = state === "completed";
          return (
            <div
              key={stage.id}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition
                ${
                  active
                    ? "border-brand-500/60 bg-brand-500/10"
                    : done
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-white/5 bg-ink-900"
                }`}
            >
              <StageIcon state={state} />
              <span
                className={`text-sm ${
                  state === "waiting" ? "text-gray-500" : "text-gray-100"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
