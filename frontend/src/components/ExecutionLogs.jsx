import { useEffect, useRef } from "react";
import { FiTerminal } from "react-icons/fi";

export default function ExecutionLogs({ logs }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    // Only follow new logs if the user is already near the bottom, and scroll
    // the log box itself rather than the page.
    const nearBottom =
      box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    if (nearBottom) {
      box.scrollTop = box.scrollHeight;
    }
  }, [logs]);

  if (!logs || logs.length === 0) return null;

  return (
    <div className="card h-full p-6 animate-fadeIn">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400">
          <FiTerminal size={15} />
        </span>
        <h2 className="font-semibold">Execution Logs</h2>
      </div>

      <div
        ref={boxRef}
        className="max-h-64 overflow-y-auto rounded-xl bg-ink-950 border border-white/5 p-4 font-mono text-sm text-emerald-300 space-y-1"
      >
        {logs.map((line, i) => (
          <div key={i}>
            <span className="text-gray-500 mr-2">›</span>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}
