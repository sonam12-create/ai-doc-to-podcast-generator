import { useState, useRef } from "react";
import { FiUploadCloud, FiFileText, FiX } from "react-icons/fi";

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export default function UploadZone({ file, onFileSelected }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const ACCEPT = ".pdf,.txt,.md,.markdown";

  function handleFiles(files) {
    if (files && files.length > 0) {
      onFileSelected(files[0]);
    }
  }

  return (
    <div className="h-full animate-fadeIn">
      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`h-full cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center shadow-card transition
            ${
              dragging
                ? "border-brand-400 bg-brand-500/10"
                : "border-ink-600 bg-ink-800 hover:border-brand-500/60 hover:bg-ink-700/50"
            }`}
        >
          <span className="mx-auto mb-4 grid place-items-center w-14 h-14 rounded-2xl bg-brand-600/15 text-brand-400">
            <FiUploadCloud size={26} />
          </span>
          <p className="text-lg font-medium">Drag & drop your document here</p>
          <p className="text-gray-400 text-sm mt-1">
            or click to browse — PDF, TXT, or Markdown
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      ) : (
        <div className="card h-full p-5 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="p-3 rounded-xl bg-brand-600/15 text-brand-400">
              <FiFileText size={22} />
            </span>
            <div>
              <p className="font-medium">{file.name}</p>
              <p className="text-gray-400 text-sm">{formatSize(file.size)}</p>
            </div>
          </div>
          <button
            onClick={() => onFileSelected(null)}
            className="p-2 rounded-lg hover:bg-ink-700 text-gray-400 hover:text-white transition"
            title="Remove file"
          >
            <FiX size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
