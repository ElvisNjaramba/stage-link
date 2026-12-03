import { useEffect, useRef } from "react";

/** Renders a LiveKit video track. Detaches cleanly when the track changes. */
export default function VideoTile({ track, muted = false, mirror = false, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return undefined;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      className={`w-full h-full object-contain bg-black ${mirror ? "-scale-x-100" : ""} ${className}`}
    />
  );
}
