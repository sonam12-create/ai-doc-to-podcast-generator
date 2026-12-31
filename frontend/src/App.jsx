import { useState, useEffect, useRef } from "react";
import Header from "./components/Header.jsx";
import Sidebar from "./components/Sidebar.jsx";
import UploadZone from "./components/UploadZone.jsx";
import ConfigPanel from "./components/ConfigPanel.jsx";
import PipelineVisualizer from "./components/PipelineVisualizer.jsx";
import PlannerView from "./components/PlannerView.jsx";
import TranscriptViewer from "./components/TranscriptViewer.jsx";
import AudioPlayer from "./components/AudioPlayer.jsx";
import ExecutionLogs from "./components/ExecutionLogs.jsx";
import { startGeneration, getStatus, cancelGeneration } from "./api/client.js";

export default function App() {
  const [file, setFile] = useState(null);
  const [config, setConfig] = useState({
    style: "educational",
    voice: "female",
    length: "medium",
  });

  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeSection, setActiveSection] = useState("upload");

  const pollRef = useRef(null);

  async function handleGenerate() {
    if (!file) return;
    setErrorMsg("");
    setStatus(null);
    setLoading(true);

    try {
      const id = await startGeneration(file, config);
      setJobId(id);
    } catch (err) {
      setErrorMsg(err?.response?.data?.error || err.message);
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!jobId) return;
    try {
      await cancelGeneration(jobId);
    } catch (err) {
    }
  }

  useEffect(() => {
    if (!jobId) return;

    let consecutiveFailures = 0;
    const MAX_FAILURES = 5;

    async function poll() {
      try {
        const data = await getStatus(jobId);
        consecutiveFailures = 0;
        setStatus(data);

        if (
          data.status === "completed" ||
          data.status === "error" ||
          data.status === "cancelled"
        ) {
          clearInterval(pollRef.current);
          setLoading(false);
          if (data.status === "error") {
            setErrorMsg(data.error || "Generation failed.");
          }
        }
      } catch (err) {
        consecutiveFailures += 1;
        if (consecutiveFailures >= MAX_FAILURES) {
          clearInterval(pollRef.current);
          setLoading(false);
          setErrorMsg(
            "Lost connection to the server. Make sure the backend is running on http://localhost:5000."
          );
        }
      }
    }

    poll();
    pollRef.current = setInterval(poll, 1000);

    return () => clearInterval(pollRef.current);
  }, [jobId]);

  const started = Boolean(jobId);

  const available = [
    "upload",
    "configuration",
    ...(started ? ["pipeline"] : []),
    ...(status?.plan?.length ? ["plan"] : []),
    ...(status?.logs?.length ? ["logs"] : []),
    ...(status?.transcript ? ["transcript"] : []),
    ...(status?.audioUrl ? ["podcast"] : []),
  ];

  useEffect(() => {
    const sections = available
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [available.join(",")]);

  return (
    <div className="min-h-screen">
      <Sidebar active={activeSection} available={available} />

      <main className="lg:pl-60">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 pb-24">
          <Header available={available} />

          {errorMsg && (
            <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-200 text-sm">
              {errorMsg}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5 mb-6">
            <section id="upload" className="scroll-mt-6">
              <UploadZone file={file} onFileSelected={setFile} />
            </section>
            <section id="configuration" className="scroll-mt-6">
              <ConfigPanel
                config={config}
                setConfig={setConfig}
                onGenerate={handleGenerate}
                disabled={!file}
                loading={loading}
              />
            </section>
          </div>

          {loading && (
            <div className="mb-6 flex justify-end">
              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl border border-red-500/50 bg-red-500/10 text-red-200 text-sm hover:bg-red-500/20 transition"
              >
                Cancel generation
              </button>
            </div>
          )}

          {status?.status === "cancelled" && (
            <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-200 text-sm">
              Generation was cancelled. You can adjust your options and generate
              again.
            </div>
          )}

          {started && (
            <div className="space-y-5">
              <section id="pipeline" className="scroll-mt-6">
                <PipelineVisualizer stages={status?.stages} />
              </section>

              <div className="grid md:grid-cols-2 gap-5">
                <section id="plan" className="scroll-mt-6">
                  <PlannerView plan={status?.plan} />
                </section>
                <section id="logs" className="scroll-mt-6">
                  <ExecutionLogs logs={status?.logs} />
                </section>
              </div>

              <section id="transcript" className="scroll-mt-6">
                <TranscriptViewer
                  transcript={status?.transcript}
                  reflectionNotes={status?.reflectionNotes}
                />
              </section>

              <section id="podcast" className="scroll-mt-6">
                <AudioPlayer audioUrl={status?.audioUrl} />
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
