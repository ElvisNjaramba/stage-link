import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RoomEvent, Track, createLocalTracks } from "livekit-client";
import { Camera, CameraOff, Copy, Mic, MicOff, Radio, Square } from "lucide-react";
import { API_URL } from "../api/axios";
import { createStream, endStream, startStream } from "../api/streams";
import VideoTile from "../features/live/VideoTile";
import { QUALITY, createRoom, describeError, formatElapsed } from "../features/live/liveRoom";

// phase: setup | preview | starting | live | lost | ending | ended
export default function GoLive() {
  const [form, setForm] = useState({ title: "", category: "", quality: "540p" });
  const [phase, setPhase] = useState("setup");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [videoTrack, setVideoTrack] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [conn, setConn] = useState("connected");
  const [viewers, setViewers] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);

  const roomRef = useRef(null);
  const tracksRef = useRef({ video: null, audio: null });
  const streamIdRef = useRef(null);
  const phaseRef = useRef("setup");

  const updatePhase = useCallback((next) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const stopTracks = useCallback(() => {
    const { video, audio } = tracksRef.current;
    video?.stop();
    audio?.stop();
    tracksRef.current = { video: null, audio: null };
    setVideoTrack(null);
  }, []);

  const acquireTracks = useCallback(
    async (quality) => {
      stopTracks();
      const tracks = await createLocalTracks({
        audio: true,
        video: { resolution: QUALITY[quality].resolution, facingMode: "user" },
      });
      const video = tracks.find((t) => t.kind === Track.Kind.Video) || null;
      const audio = tracks.find((t) => t.kind === Track.Kind.Audio) || null;
      tracksRef.current = { video, audio };
      setVideoTrack(video);
      setMicOn(true);
      setCamOn(true);
    },
    [stopTracks]
  );

  const preview = async (quality = form.quality) => {
    setError("");
    setBusy(true);
    try {
      await acquireTracks(quality);
      updatePhase("preview");
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const connectAndPublish = useCallback(
    async (credentials) => {
      const room = createRoom();
      const updateViewers = () => setViewers(room.remoteParticipants.size);
      room.on(RoomEvent.Reconnecting, () => setConn("reconnecting"));
      room.on(RoomEvent.Reconnected, () => setConn("connected"));
      room.on(RoomEvent.ParticipantConnected, updateViewers);
      room.on(RoomEvent.ParticipantDisconnected, updateViewers);
      room.on(RoomEvent.Disconnected, () => {
        // Only an unexpected drop while live; our own disconnect clears roomRef first.
        if (roomRef.current === room && phaseRef.current === "live") updatePhase("lost");
      });

      await room.connect(credentials.url, credentials.token);
      roomRef.current = room;
      const { video, audio } = tracksRef.current;
      for (const track of [video, audio]) {
        if (track) await room.localParticipant.publishTrack(track);
      }
      setConn("connected");
      updateViewers();
    },
    [updatePhase]
  );

  const goLive = async () => {
    if (!form.title.trim()) {
      setError("Give your live a title first.");
      return;
    }
    setError("");
    updatePhase("starting");
    try {
      if (!streamIdRef.current) {
        const created = await createStream({ title: form.title.trim(), category: form.category.trim() });
        streamIdRef.current = created.id;
      }
      const { livekit } = await startStream(streamIdRef.current);
      await connectAndPublish(livekit);
      setStartedAt(Date.now());
      updatePhase("live");
    } catch (err) {
      setError(describeError(err));
      roomRef.current?.disconnect();
      roomRef.current = null;
      updatePhase(tracksRef.current.video ? "preview" : "setup");
    }
  };

  // After a dropped connection: new tracks, fresh token, same stream.
  const reconnect = async () => {
    setError("");
    setBusy(true);
    try {
      await acquireTracks(form.quality);
      const { livekit } = await startStream(streamIdRef.current);
      await connectAndPublish(livekit);
      updatePhase("live");
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const endLive = async () => {
    updatePhase("ending");
    const room = roomRef.current;
    roomRef.current = null;
    room?.disconnect();
    stopTracks();
    try {
      await endStream(streamIdRef.current);
    } catch (err) {
      setError(describeError(err));
    }
    updatePhase("ended");
  };

  const toggleMic = async () => {
    const audio = tracksRef.current.audio;
    if (!audio) return;
    if (audio.isMuted) await audio.unmute();
    else await audio.mute();
    setMicOn(!audio.isMuted);
  };

  const toggleCam = async () => {
    const video = tracksRef.current.video;
    if (!video) return;
    if (video.isMuted) await video.unmute();
    else await video.mute();
    setCamOn(!video.isMuted);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/live/${streamIdRef.current}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard can be blocked; the link is also shown on screen */
    }
  };

  useEffect(() => {
    if (phase !== "live" || !startedAt) return undefined;
    const t = setInterval(() => setElapsed(Date.now() - startedAt), 1000);
    return () => clearInterval(t);
  }, [phase, startedAt]);

  // Leaving while live: warn on tab close, and end the stream on the way out
  // so it does not stay "live" with nobody publishing.
  useEffect(() => {
    const isOn = () => ["live", "lost", "starting"].includes(phaseRef.current);
    const warn = (e) => {
      if (isOn()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const endOnHide = () => {
      if (isOn() && streamIdRef.current) {
        fetch(`${API_URL}streams/${streamIdRef.current}/end/`, {
          method: "POST",
          keepalive: true,
          headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
        }).catch(() => {});
      }
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", endOnHide);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", endOnHide);
      if (isOn() && streamIdRef.current) {
        roomRef.current?.disconnect();
        roomRef.current = null;
        endStream(streamIdRef.current).catch(() => {});
      }
      stopTracks();
    };
  }, [stopTracks]);

  const isLive = phase === "live";
  const showVideo = ["preview", "starting", "live", "lost", "ending"].includes(phase);
  const shareUrl = streamIdRef.current ? `${window.location.origin}/live/${streamIdRef.current}` : "";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/creator/dashboard" className="text-sm text-gray-600 hover:text-gray-900">← Dashboard</Link>
          {isLive && (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-600">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> LIVE · {formatElapsed(elapsed)}
              <span className="text-gray-500 font-normal">· {viewers} watching</span>
            </span>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
            {showVideo && videoTrack && <VideoTile track={videoTrack} muted mirror />}
            {!showVideo && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 px-6 text-center">
                {phase === "ended" ? "Your live has ended." : "Your camera preview will appear here."}
              </div>
            )}
            {conn === "reconnecting" && isLive && (
              <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs px-2 py-1 rounded">Reconnecting…</div>
            )}
            {phase === "lost" && (
              <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3 text-white text-center px-6">
                <p>Your connection dropped.</p>
                <button onClick={reconnect} disabled={busy} className="bg-white text-gray-900 px-4 py-2 rounded-lg font-medium disabled:opacity-60">
                  {busy ? "Reconnecting…" : "Reconnect"}
                </button>
              </div>
            )}
          </div>

          {["preview", "live"].includes(phase) && (
            <div className="mt-3 flex gap-3">
              <button onClick={toggleMic} className="px-3 py-2 rounded-lg border border-gray-300 bg-white inline-flex items-center gap-2 text-sm">
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-red-500" />} {micOn ? "Mic on" : "Muted"}
              </button>
              <button onClick={toggleCam} className="px-3 py-2 rounded-lg border border-gray-300 bg-white inline-flex items-center gap-2 text-sm">
                {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4 text-red-500" />} {camOn ? "Camera on" : "Camera off"}
              </button>
            </div>
          )}
        </section>

        <aside className="bg-white rounded-xl border border-gray-200 p-5 h-fit">
          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

          {["setup", "preview", "starting"].includes(phase) && (
            <div className="space-y-3">
              <h1 className="text-lg font-semibold text-gray-900">Go live</h1>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={120}
                placeholder="Title"
                disabled={phase === "starting"}
                className="w-full p-2 border rounded"
              />
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                maxLength={50}
                placeholder="Category (optional)"
                disabled={phase === "starting"}
                className="w-full p-2 border rounded"
              />
              <label className="block text-sm text-gray-600">
                Quality
                <select
                  value={form.quality}
                  disabled={phase === "starting"}
                  onChange={(e) => {
                    setForm({ ...form, quality: e.target.value });
                    if (phase === "preview") preview(e.target.value);
                  }}
                  className="mt-1 w-full p-2 border rounded bg-white"
                >
                  <option value="360p">360p (weak network or phone)</option>
                  <option value="540p">540p (balanced)</option>
                  <option value="720p">720p (best)</option>
                </select>
              </label>

              {phase === "setup" && (
                <button onClick={() => preview()} disabled={busy} className="w-full bg-gray-900 text-white py-2 rounded-lg disabled:opacity-60">
                  {busy ? "Opening camera…" : "Preview camera"}
                </button>
              )}
              {phase !== "setup" && (
                <button
                  onClick={goLive}
                  disabled={phase === "starting"}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Radio className="h-4 w-4" /> {phase === "starting" ? "Starting…" : "Go live"}
                </button>
              )}
            </div>
          )}

          {(isLive || phase === "lost" || phase === "ending") && (
            <div className="space-y-3">
              <h1 className="text-lg font-semibold text-gray-900">{form.title}</h1>
              <div>
                <p className="text-xs text-gray-500 mb-1">Share this link (viewers must sign in)</p>
                <div className="flex gap-2">
                  <input readOnly value={shareUrl} className="flex-1 p-2 border rounded text-xs bg-gray-50" onFocus={(e) => e.target.select()} />
                  <button onClick={copyLink} className="px-3 border rounded inline-flex items-center gap-1 text-sm">
                    <Copy className="h-4 w-4" /> {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <button
                onClick={endLive}
                disabled={phase === "ending"}
                className="w-full bg-gray-900 hover:bg-black text-white py-2 rounded-lg inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Square className="h-4 w-4" /> {phase === "ending" ? "Ending…" : "End live"}
              </button>
            </div>
          )}

          {phase === "ended" && (
            <div className="space-y-3">
              <h1 className="text-lg font-semibold text-gray-900">That was a wrap</h1>
              <p className="text-sm text-gray-600">Duration {formatElapsed(elapsed)}.</p>
              <button
                onClick={() => {
                  streamIdRef.current = null;
                  setElapsed(0);
                  setStartedAt(null);
                  setError("");
                  updatePhase("setup");
                }}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg"
              >
                Start another
              </button>
              <Link to="/creator/dashboard" className="block text-center text-sm text-gray-600 underline">Back to dashboard</Link>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
