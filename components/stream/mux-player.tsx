"use client";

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
  return (
    <MuxPlayer
      playbackId={playbackId}
      streamType={isLive ? "live" : "on-demand"}
      title={title}
      autoPlay={autoPlay}
      onPlay={onPlay}
      accentColor="#5B8FEF"
      style={{ width: "100%", aspectRatio: "16/9" }}
    />
  );
}
