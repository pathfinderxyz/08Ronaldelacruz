import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL ?? "";
export const API = `${BACKEND_URL}/api`;

export const PORTRAIT_FALLBACK =
  "https://images.unsplash.com/photo-1718209881007-c0ecdfc00f9d?crop=entropy&cs=srgb&fm=jpg&q=85&w=900";
export const MEDIA_FALLBACK =
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200";
export const onImgError = (e) => {
  if (e.currentTarget.src !== PORTRAIT_FALLBACK) e.currentTarget.src = PORTRAIT_FALLBACK;
};
export const onMediaError = (e) => {
  if (e.currentTarget.src !== MEDIA_FALLBACK) e.currentTarget.src = MEDIA_FALLBACK;
};

const client = axios.create({ baseURL: API });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("rdc_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const api = {
  get: (url, config) => client.get(url, config).then((r) => r.data),
  post: (url, body, config) => client.post(url, body, config).then((r) => r.data),
  put: (url, body, config) => client.put(url, body, config).then((r) => r.data),
  del: (url, config) => client.delete(url, config).then((r) => r.data),
  raw: client,
};

export function formatApiErrorDetail(detail) {
  if (detail == null) return "Algo salió mal. Inténtalo de nuevo.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}
