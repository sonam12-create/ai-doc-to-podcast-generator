import say from "say";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import ffmpegPath from "ffmpeg-static";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, "../../output");

function cleanForSpeech(text) {
  return text
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`>#-]/g, " ")
    .replace(/\n{2,}/g, ". ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

const VOICE_MAP = {
  win32: { male: "Microsoft David Desktop", female: "Microsoft Zira Desktop" },
  darwin: { male: "Alex", female: "Samantha" },
  linux: { male: "male1", female: "female1" },
};

function resolveVoice(voice) {
  const platformVoices = VOICE_MAP[process.platform];
  if (!platformVoices) return null;
  return platformVoices[voice] || platformVoices.female;
}

export async function generatePodcast({ transcript, voice = "female" }) {
  await fs.ensureDir(OUTPUT_DIR);

  const speechText = cleanForSpeech(transcript);
  const systemVoice = resolveVoice(voice);

  const wavPath = path.join(OUTPUT_DIR, "podcast.wav");
  const mp3Path = path.join(OUTPUT_DIR, "podcast.mp3");

  await new Promise((resolve, reject) => {
    say.export(speechText, systemVoice, 1.0, wavPath, (err) => {
      if (err) reject(new Error("TTS failed: " + err));
      else resolve();
    });
  });

  await convertWavToMp3(wavPath, mp3Path);

  await fs.remove(wavPath).catch(() => {});

  return { mp3Path, fileName: "podcast.mp3" };
}

function convertWavToMp3(wavPath, mp3Path) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i", wavPath,
      "-codec:a", "libmp3lame",
      "-qscale:a", "2",
      mp3Path,
    ];

    const proc = spawn(ffmpegPath, args);

    proc.on("error", (err) => reject(new Error("ffmpeg error: " + err.message)));
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error("ffmpeg exited with code " + code));
    });
  });
}
