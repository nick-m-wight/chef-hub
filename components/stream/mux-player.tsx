"use client";

import { useState, useEffect } from "react";
import MuxPlayer from "@mux/mux-player-react";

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
  // Start without the overlay — only show it after a confirmed 412/error.
  // Starting visible blocks the player controls, preventing the user from clicking
  // play on devices where autoplay is blocked.
  const [awaitingStream, setAwaitingStream] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  // While waiting, force-remount the player every 10s to skip Mux's 60s internal retry.
  useEffect(() => {
    if (!awaitingStream || !isLive) return;
    const timer = setTimeout(() => setRetryKey((k) => k + 1), 10_000);
    return () => clearTimeout(timer);
  }, [awaitingStream, isLive, retryKey]);

  return (
    <div className="relative w-full">
      <MuxPlayer
        key={retryKey}
        playbackId={playbackId}
        streamType={isLive ? "live" : "on-demand"}
        title={title}
        autoPlay={autoPlay}
        onPlaying={() => {
          setAwaitingStream(false);
          onPlay?.();
        }}
        onError={() => {
          if (isLive) setAwaitingStream(true);
        }}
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
