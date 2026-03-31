"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Send } from "lucide-react";

interface ChatMessage {
  id: string;
  username: string;
  text: string;
  isChef: boolean;
  ts: number;
}

interface LiveChatProps {
  videoId: string;
  chefId: string;
  viewerUsername: string | null; // null = not logged in
  isChef: boolean;
}

export function LiveChat({ videoId, viewerUsername, isChef }: LiveChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>["channel"]> | null>(null);

  const displayName = viewerUsername ?? "Guest";

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`live-chat:${videoId}`, {
      config: { broadcast: { self: true } },
    });

    channel
      .on("broadcast", { event: "message" }, ({ payload }) => {
        setMessages(prev => [...prev.slice(-199), payload as ChatMessage]);
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [videoId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send() {
    const text = input.trim();
    if (!text || !channelRef.current) return;
    channelRef.current.send({
      type: "broadcast",
      event: "message",
      payload: {
        id: crypto.randomUUID(),
        username: displayName,
        text,
        isChef,
        ts: Date.now(),
      } satisfies ChatMessage,
    });
    setInput("");
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex flex-col h-full bg-panel border border-raised rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-raised flex items-center justify-between shrink-0">
        <span className="text-xs font-mono text-muted uppercase tracking-widest">Live Chat</span>
        <span className="flex items-center gap-1.5 text-xs font-mono text-red">
          <span className="w-1.5 h-1.5 rounded-full bg-red animate-pulse inline-block" />
          Live
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 min-h-0">
        {messages.length === 0 && (
          <p className="text-muted text-xs font-mono text-center pt-8">
            No messages yet — say something!
          </p>
        )}
        {messages.map(msg => (
          <div key={msg.id} className="flex gap-2 items-start">
            <span
              className={`text-xs font-mono font-semibold shrink-0 ${
                msg.isChef ? "text-amber" : "text-signal"
              }`}
            >
              {msg.isChef ? `👨‍🍳 ${msg.username}` : msg.username}
            </span>
            <span className="text-sm text-ice/90 break-words min-w-0">{msg.text}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-3 border-t border-raised shrink-0">
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={viewerUsername ? "Say something..." : "Sign in to chat"}
            disabled={!viewerUsername}
            maxLength={200}
            className="flex-1 bg-raised border border-muted rounded-lg px-3 py-2 text-sm text-ice placeholder-muted focus:outline-none focus:border-signal disabled:opacity-40 disabled:cursor-not-allowed"
          />
          <button
            onClick={send}
            disabled={!input.trim() || !viewerUsername}
            className="p-2 rounded-lg bg-signal text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-signal/90 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        {!viewerUsername && (
          <p className="text-muted text-xs font-mono mt-1.5">
            <a href="/sign-in" className="text-signal hover:underline">Sign in</a> to participate
          </p>
        )}
      </div>
    </div>
  );
}
