import { FiFileText, FiEye } from "react-icons/fi";

export default function TranscriptViewer({ transcript, reflectionNotes }) {
  if (!transcript) return null;

  return (
    <div className="card p-6 animate-fadeIn">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-brand-600/15 text-brand-400">
          <FiFileText size={15} />
        </span>
        <h2 className="font-semibold">Podcast Transcript</h2>
      </div>

      {reflectionNotes && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <div className="flex items-center gap-2 font-medium mb-1">
            <FiEye /> Reflection Notes
          </div>
          {reflectionNotes}
        </div>
      )}

      <div className="card-inset max-h-96 overflow-y-auto p-5 whitespace-pre-wrap leading-relaxed text-gray-200">
        {transcript}
      </div>
    </div>
  );
}
