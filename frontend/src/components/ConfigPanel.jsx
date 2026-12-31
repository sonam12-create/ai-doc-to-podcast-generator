import { FiSettings, FiPlay } from "react-icons/fi";

function OptionGroup({ label, value, options, onChange }) {
  return (
    <div>
      <p className="section-title mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`px-4 py-2 rounded-xl text-sm border transition capitalize
              ${
                value === opt.value
                  ? "bg-brand-600 border-brand-500 text-white shadow-glow"
                  : "bg-ink-900 border-white/5 text-gray-300 hover:border-brand-500/50 hover:text-white"
              }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ConfigPanel({ config, setConfig, onGenerate, disabled, loading }) {
  const update = (key) => (val) => setConfig({ ...config, [key]: val });

  return (
    <div className="card h-full p-6 space-y-5 animate-fadeIn">
      <div className="flex items-center gap-2.5 text-gray-100">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-brand-600/15 text-brand-400">
          <FiSettings size={15} />
        </span>
        <h2 className="font-semibold">Configuration</h2>
      </div>

      <OptionGroup
        label="Podcast Style"
        value={config.style}
        onChange={update("style")}
        options={[
          { value: "professional", label: "Professional" },
          { value: "educational", label: "Educational" },
          { value: "conversational", label: "Conversational" },
        ]}
      />

      <OptionGroup
        label="Voice"
        value={config.voice}
        onChange={update("voice")}
        options={[
          { value: "male", label: "Male" },
          { value: "female", label: "Female" },
        ]}
      />

      <OptionGroup
        label="Podcast Length"
        value={config.length}
        onChange={update("length")}
        options={[
          { value: "short", label: "Short" },
          { value: "medium", label: "Medium" },
          { value: "long", label: "Long" },
        ]}
      />

      <button
        onClick={onGenerate}
        disabled={disabled || loading}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition
          ${
            disabled || loading
              ? "bg-ink-700 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white shadow-glow"
          }`}
      >
        <FiPlay />
        {loading ? "Generating..." : "Generate Podcast"}
      </button>
    </div>
  );
}
