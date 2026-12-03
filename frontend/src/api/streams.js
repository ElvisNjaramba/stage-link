import api from "./axios";

// Shapes follow docs/openapi.yaml. `livekit` is { url, token, expires_in }.
export const createStream = (payload) =>
  api.post("streams/", payload).then((r) => r.data);

export const fetchLiveStreams = () =>
  api.get("streams/live/").then((r) => r.data);

export const fetchStream = (id) => api.get(`streams/${id}/`).then((r) => r.data);

// Host: marks the stream live, returns { stream, livekit } with a publisher token.
// Call again to get a fresh token when reconnecting.
export const startStream = (id) =>
  api.post(`streams/${id}/start/`).then((r) => r.data);

export const endStream = (id) => api.post(`streams/${id}/end/`).then((r) => r.data);

// Viewer: returns { stream, livekit, chat_ws_path } with a watch-only token.
export const joinStream = (id) => api.get(`streams/${id}/join/`).then((r) => r.data);
