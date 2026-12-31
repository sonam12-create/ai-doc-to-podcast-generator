import { useRef, useState, useEffect } from "react";
import { FiPlay, FiPause, FiDownload, FiHeadphones } from "react-icons/fi";

function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

export default function AudioPlayer({ audioUrl }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrent(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnd = () => setPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
    };
  }, [audioUrl]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play();
      setPlaying(true);
    }
  }

  function seek(e) {
    const audio = audioRef.current;
    if (!audio) return;
    const value = Number(e.target.value);
    audio.currentTime = value;
    setCurrent(value);
  }

  if (!audioUrl) return null;

  return (
    <div className="card p-6 animate-fadeIn">
      <div className="flex items-center gap-2.5 mb-5">
        <span className="grid place-items-center w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400">
          <FiHeadphones size={15} />
        </span>
        <h2 className="font-semibold">Your Podcast</h2>
      </div>

      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      <div className="flex items-center gap-4">
        <button
          onClick={togglePlay}
          className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 text-white shadow-glow transition"
        >
          {playing ? <FiPause size={20} /> : <FiPlay size={20} />}
        </button>

        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={current}
            onChange={seek}
            className="w-full accent-brand-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{formatTime(current)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <a
          href={audioUrl}
          download="podcast.mp3"
          className="flex items-center gap-2 shrink-0 px-4 py-2 rounded-xl border border-white/5 bg-ink-700 hover:bg-ink-600 text-sm transition"
        >
          <FiDownload /> Download
        </a>
      </div>
    </div>
  );
}
