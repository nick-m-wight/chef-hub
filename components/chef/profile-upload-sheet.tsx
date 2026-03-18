"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"
import { UploadRecipe } from "@/components/studio/upload-recipe"
import { UploadMerch } from "@/components/studio/upload-merch"

type SheetTab = "recipes" | "merch" | "videos"

interface ProfileUploadSheetProps {
  tab: SheetTab
  videos: { id: string; title: string }[]
  onClose: () => void
}

const TITLES: Record<SheetTab, string> = {
  recipes: "Add a recipe",
  merch:   "List a product",
  videos:  "Go Live / Upload",
}

export function ProfileUploadSheet({ tab, videos, onClose }: ProfileUploadSheetProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg h-full bg-deep border-l border-raised flex flex-col shadow-2xl animate-slide-in-right overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-raised shrink-0">
          <h2 className="text-ice font-serif text-xl">{TITLES[tab]}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-muted hover:text-ice hover:bg-raised transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === "recipes" && <UploadRecipe videos={videos} />}
          {tab === "merch"   && <UploadMerch />}
          {tab === "videos"  && <VideoUploadPrompt />}
        </div>
      </div>
    </div>
  )
}

function VideoUploadPrompt() {
  return (
    <div className="space-y-6">
      <p className="text-mid text-sm leading-relaxed">
        Upload a pre-recorded video or go live directly from Chef Studio.
      </p>

      <div className="grid grid-cols-1 gap-3">
        <a
          href="/studio/go-live"
          className="flex flex-col gap-1.5 p-4 rounded-2xl bg-panel border border-red/25 hover:border-red/50 hover:bg-raised transition-colors group"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red animate-pulse" />
            <span className="text-ice font-medium text-sm font-sans">Go Live</span>
          </div>
          <p className="text-muted text-xs">Start a live stream from Studio — set your title, access tier, and hit broadcast.</p>
        </a>

        <a
          href="/studio/upload"
          className="flex flex-col gap-1.5 p-4 rounded-2xl bg-panel border border-raised hover:border-slate hover:bg-raised transition-colors group"
        >
          <span className="text-ice font-medium text-sm font-sans">Upload a video</span>
          <p className="text-muted text-xs">Upload a pre-recorded cooking video, set your access tier and pricing.</p>
        </a>
      </div>
    </div>
  )
}
