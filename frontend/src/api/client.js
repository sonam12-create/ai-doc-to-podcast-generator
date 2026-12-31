import axios from "axios";

const api = axios.create({ baseURL: "/" });

export async function startGeneration(file, config) {
  const form = new FormData();
  form.append("file", file);
  form.append("style", config.style);
  form.append("voice", config.voice);
  form.append("length", config.length);

  const { data } = await api.post("/api/generate", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.jobId;
}

export async function getStatus(jobId) {
  const { data } = await api.get(`/api/status/${jobId}`);
  return data;
}

export async function cancelGeneration(jobId) {
  const { data } = await api.post(`/api/cancel/${jobId}`);
  return data;
}
