"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface LikeButtonProps {
  targetType: "video" | "merch" | "recipe";
  targetId: string;
  initialCount: number;
  initialLiked: boolean;
  isAuthed: boolean;
  readOnly?: boolean;
}

export function LikeButton({ targetType, targetId, initialCount, initialLiked, isAuthed, readOnly }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function handleClick() {
    if (!isAuthed) {
      router.push("/sign-in");
      return;
    }
    if (pending) return;
    setPending(true);
    // Optimistic update
    setLiked((prev) => !prev);
    setCount((prev) => liked ? prev - 1 : prev + 1);
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_type: targetType, target_id: targetId }),
      });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setCount(data.count);
      } else {
        // Revert on error
        setLiked((prev) => !prev);
        setCount((prev) => liked ? prev + 1 : prev - 1);
      }
    } catch {
      setLiked((prev) => !prev);
      setCount((prev) => liked ? prev + 1 : prev - 1);
    } finally {
      setPending(false);
    }
  }

  if (readOnly) {
    return (
      <div className="flex items-center gap-1 text-muted">
        <Heart className="w-3.5 h-3.5" />
        {count > 0 && <span className="font-mono text-xs">{count}</span>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-sans transition-colors disabled:opacity-60",
        liked
          ? "bg-red/10 border-red/30 text-red hover:bg-red/20"
          : "bg-raised border-raised text-mid hover:text-ice hover:border-slate"
      )}
    >
      <Heart className={cn("w-4 h-4", liked && "fill-red")} />
      <span className="font-mono text-xs">{count > 0 ? count : ""}</span>
    </button>
  );
}
