"use client";

import { useState, useRef, useEffect } from "react";
import MuxPlayer from "@mux/mux-player-react";
import type MuxPlayerElement from "@mux/mux-player";

interface MuxVideoPlayerProps {
  playbackId: string;
  isLive?: boolean;
  title?: string;
  autoPlay?: boolean;
  onPlay?: () => void;
}

export function MuxVideoPlayer({
  playbackId,
  isLive,
  title,
  autoPlay,
  onPlay,
}: MuxVideoPlayerProps) {
  // Live streams start in "waiting" state until the player confirms video is playing.
  const [awaitingStream, setAwaitingStream] = useState(isLive ?? false);
  // Incrementing this key force-remounts the player, triggering an immediate retry.
  const [retryKey, setRetryKey] = useState(0);
  const playerRef = useRef<MuxPlayerElement>(null);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isLive) return;

    const onPlaying = () => { setAwaitingStream(false); onPlay?.(); };
    const onError = () => setAwaitingStream(true);

    player.addEventListener("playing", onPlaying);
    player.addEventListener("error", onError);
    return () => {
      player.removeEventListener("playing", onPlaying);
      player.removeEventListener("error", onError);
    };
  }, [isLive, onPlay, retryKey]);

  // While waiting, retry every 10 seconds instead of Mux's built-in 60-second interval.
  useEffect(() => {
    if (!awaitingStream || !isLive) return;
    const timer = setTimeout(() => setRetryKey((k) => k + 1), 10_000);
    return () => clearTimeout(timer);
  }, [awaitingStream, isLive, retryKey]);

  return (
    <div className="relative w-full">
      <MuxPlayer
        key={retryKey}
        ref={playerRef}
        playbackId={playbackId}
        streamType={isLive ? "live" : "on-demand"}
        title={title}
        autoPlay={autoPlay}
        onPlay={isLive ? undefined : onPlay}
        accentColor="#5B8FEF"
        style={{ width: "100%", aspectRatio: "16/9", display: "block" }}
      />
      {awaitingStream && (
        <div className="absolute inset-0 bg-raised flex flex-col items-center justify-center gap-3 z-10">
          <div className="w-10 h-10 rounded-full border-2 border-signal border-t-transparent animate-spin" />
          <p className="text-mid text-sm">Waiting for stream to begin…</p>
          <p className="text-muted text-xs font-mono">Checking again in 10s</p>
        </div>
      )}
    </div>
  );
}
