import { FaPodcast } from "react-icons/fa";
import {
  FiUploadCloud,
  FiSettings,
  FiActivity,
  FiList,
  FiTerminal,
  FiFileText,
  FiHeadphones,
} from "react-icons/fi";

const NAV = [
  { id: "upload", label: "Upload", icon: FiUploadCloud },
  { id: "configuration", label: "Configuration", icon: FiSettings },
  { id: "pipeline", label: "Pipeline", icon: FiActivity },
  { id: "plan", label: "Execution Plan", icon: FiList },
  { id: "logs", label: "Logs", icon: FiTerminal },
  { id: "transcript", label: "Transcript", icon: FiFileText },
  { id: "podcast", label: "Podcast", icon: FiHeadphones },
];

export default function Sidebar({ active, available }) {
  function goTo(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-white/5 bg-ink-900">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 text-white">
          <FaPodcast size={15} />
        </span>
        <span className="font-semibold tracking-tight">Doc2Podcast</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        <p className="section-title px-3 pb-2 pt-2">Workspace</p>

        {NAV.map(({ id, label, icon: Icon }) => {
          const enabled = available.includes(id);
          return (
            <button
              key={id}
              onClick={() => enabled && goTo(id)}
              disabled={!enabled}
              className={`nav-item w-full text-left ${
                active === id ? "nav-item-active" : ""
              } ${enabled ? "" : "opacity-40 cursor-not-allowed hover:bg-transparent"}`}
            >
              <Icon size={16} className="shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

    </aside>
  );
}
