import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { RoomEvent } from "livekit-client";
import { Volume2 } from "lucide-react";
import { fetchStream, joinStream } from "../api/streams";
import VideoTile from "../features/live/VideoTile";
import { createRoom, describeError } from "../features/live/liveRoom";

export default function WatchLive() {
  const { id } = useParams();
  const [attempt, setAttempt] = useState(0); // bump to rejoin with a fresh token
  const [phase, setPhase] = useState("connecting"); // connecting | watching | disconnected | error
  const [error, setError] = useState("");
  const [stream, setStream] = useState(null);
  const [videoTrack, setVideoTrack] = useState(null);
  const [hostHere, setHostHere] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [watching, setWatching] = useState(0);
  const roomRef = useRef(null);
  const audioBox = useRef(null);

  // The server is the source of truth for "has the host ended it?"
  const status = useQuery({
    queryKey: ["stream", id],
    queryFn: () => fetchStream(id),
    refetchInterval: 10_000,
    staleTime: 0,
    enabled: phase !== "error",
  });
  const ended = status.data?.status === "ended";

  useEffect(() => {
    let cancelled = false;
    const room = createRoom();
    roomRef.current = room;
    let hostIdentity = null;

    const refreshPresence = () => {
      setHostHere(hostIdentity ? room.remoteParticipants.has(hostIdentity) : true);
      setWatching(room.remoteParticipants.size);
    };

    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind === "video") {
        setVideoTrack(track);
      } else if (track.kind === "audio") {
        audioBox.current?.appendChild(track.attach());
      }
    });
    room.on(RoomEvent.TrackUnsubscribed, (track) => {
      if (track.kind === "video") setVideoTrack((t) => (t === track ? null : t));
      else track.detach().forEach((el) => el.remove());
    });
    room.on(RoomEvent.ParticipantConnected, refreshPresence);
    room.on(RoomEvent.ParticipantDisconnected, refreshPresence);
    room.on(RoomEvent.AudioPlaybackStatusChanged, () => setAudioBlocked(!room.canPlaybackAudio));
    room.on(RoomEvent.Disconnected, () => {
      if (!cancelled) setPhase("disconnected");
    });

    (async () => {
      setPhase("connecting");
      setError("");
      setVideoTrack(null);
      try {
        const data = await joinStream(id);
        if (cancelled) return;
        setStream(data.stream);
        hostIdentity = `user-${data.stream.creator.id}`;
        await room.connect(data.livekit.url, data.livekit.token);
        if (cancelled) {
          room.disconnect();
          return;
        }
        setPhase("watching");
        setAudioBlocked(!room.canPlaybackAudio);
        refreshPresence();
      } catch (err) {
        if (!cancelled) {
          setError(describeError(err));
          setPhase("error");
        }
      }
    })();

    return () => {
      cancelled = true;
      room.disconnect();
      if (roomRef.current === room) roomRef.current = null;
    };
  }, [id, attempt]);

  // Host ended the live: stop receiving.
  useEffect(() => {
    if (ended) roomRef.current?.disconnect();
  }, [ended]);

  const enableAudio = () => {
    roomRef.current?.startAudio().then(() => setAudioBlocked(false)).catch(() => {});
  };

  const info = stream || status.data;
  let overlay = null;
  if (ended) overlay = { text: "This live has ended.", action: <Link to="/live" className="underline">See who else is live</Link> };
  else if (phase === "error") overlay = { text: error, action: <Link to="/live" className="underline">Back to live streams</Link> };
  else if (phase === "disconnected") overlay = { text: "You were disconnected.", action: <button onClick={() => setAttempt((n) => n + 1)} className="underline">Rejoin</button> };
  else if (phase === "connecting") overlay = { text: "Connecting…" };
  else if (!hostHere) overlay = { text: "The host has stepped away. Waiting for them to return…" };
  else if (!videoTrack) overlay = { text: "Waiting for the host's video…" };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="px-4 h-14 flex items-center justify-between border-b border-gray-800">
        <Link to="/live" className="text-sm text-gray-300 hover:text-white">← Live now</Link>
        <span className="text-sm text-gray-400">{phase === "watching" && !ended ? `${watching} watching` : ""}</span>
      </header>

      <main className="max-w-5xl mx-auto p-4">
        <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
          {videoTrack && !ended && <VideoTile track={videoTrack} />}

          {overlay && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-center px-6">
              <p className="text-gray-100">{overlay.text}</p>
              {overlay.action && <div className="text-indigo-300">{overlay.action}</div>}
            </div>
          )}

          {audioBlocked && !overlay && (
            <button
              onClick={enableAudio}
              className="absolute bottom-4 left-4 bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2"
            >
              <Volume2 className="h-4 w-4" /> Tap to turn on sound
            </button>
          )}
        </div>

        <div ref={audioBox} className="hidden" />

        {info && (
          <div className="mt-4">
            <h1 className="text-xl font-semibold">{info.title}</h1>
            <p className="text-gray-400 text-sm">
              {info.creator?.stage_name || info.creator?.username}
              {info.category ? ` · ${info.category}` : ""}
            </p>
          </div>
        )}
        <p className="mt-6 text-xs text-gray-500">Live chat and gifts arrive in the next steps.</p>
      </main>
    </div>
  );
}
