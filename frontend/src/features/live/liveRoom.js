import { Room, VideoPresets } from "livekit-client";

// Encoding presets: cheap phones and weak networks need the lower ones.
export const QUALITY = {
  "360p": VideoPresets.h360,
  "540p": VideoPresets.h540,
  "720p": VideoPresets.h720,
};

export function createRoom() {
  // adaptiveStream: viewers only receive the resolution they render.
  // dynacast: the host stops encoding layers nobody is watching.
  return new Room({ adaptiveStream: true, dynacast: true });
}

/** Turn API, camera and LiveKit failures into something a person can act on. */
export function describeError(err) {
  const api = err?.response?.data?.error;
  if (api) return api;
  if (err?.response?.status === 401) return "Please sign in again.";
  if (err?.response?.status) return "The server had a problem. Please try again.";

  switch (err?.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Camera or microphone permission was denied. Allow access in your browser and try again.";
    case "NotFoundError":
      return "No camera or microphone was found on this device.";
    case "NotReadableError":
      return "Your camera or microphone is being used by another app.";
    case "OverconstrainedError":
      return "This camera cannot do the selected quality. Pick a lower one.";
    default:
      break;
  }
  if (err?.message) return err.message;
  return "Something went wrong. Please try again.";
}

export function formatElapsed(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
