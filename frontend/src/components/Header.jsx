import {
  FiUploadCloud,
  FiSettings,
  FiActivity,
  FiFileText,
  FiHeadphones,
} from "react-icons/fi";

const QUICK = [
  { id: "upload", label: "Upload", icon: FiUploadCloud },
  { id: "configuration", label: "Configuration", icon: FiSettings },
  { id: "pipeline", label: "Pipeline", icon: FiActivity },
  { id: "transcript", label: "Transcript", icon: FiFileText },
  { id: "podcast", label: "Podcast", icon: FiHeadphones },
];

export default function Header({ available }) {
  function goTo(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <header className="pt-8 pb-6 animate-fadeIn">
      <h1 className="text-2xl md:text-[28px] font-bold tracking-tight">
        AI Doc-to-Podcast Generator
      </h1>
      <p className="mt-1.5 text-gray-400">
        Convert documents into AI-generated podcasts using Agentic AI
      </p>

      <div className="mt-6 rounded-2xl bg-gradient-to-r from-brand-600 via-brand-500 to-fuchsia-500 p-1 shadow-glow">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK.map(({ id, label, icon: Icon }) => {
            const enabled = available.includes(id);
            return (
              <button
                key={id}
                onClick={() => enabled && goTo(id)}
                disabled={!enabled}
                className={`flex flex-col items-center gap-2 rounded-xl px-3 py-4 text-white transition
                  ${
                    enabled
                      ? "hover:bg-white/15"
                      : "opacity-50 cursor-not-allowed"
                  }`}
              >
                <Icon size={20} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
