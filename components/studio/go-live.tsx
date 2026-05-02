'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MuxVideoPlayer } from '@/components/stream/mux-player'
import {
  Radio,
  Eye,
  EyeOff,
  MessageSquare,
  DollarSign,
  Activity,
  Copy,
  RefreshCw,
  Camera,
  Mic,
  Monitor,
  BookOpen,
  BarChart2,
  Gift,
  Square,
  Loader2,
  Check,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type AccessLevel = 'public' | 'subscribers' | 'ticket_holders'

interface GoLiveProps {
  initialStreamKey: string | null
  initialStreamId: string | null
  initialPlaybackId: string | null
  initialVideoId: string | null
  isAlreadyLive: boolean
  restreamAddOn: string | null
  streamingEnabled: boolean
}

const CATEGORIES = [
  'Cooking & Recipes', 'Baking & Pastry', 'Meal Prep', 'Live Cook-Along',
  'Knife Skills', 'Wine & Pairing', 'Nutrition', 'Q&A',
]

const LANGUAGES = ['English', 'Spanish', 'French', 'Japanese', 'Korean', 'Mandarin', 'Italian', 'Portuguese']

const MULTISTREAM_PLATFORMS = ['Twitch', 'YouTube', 'Instagram', 'Facebook']

type ControlToggle = 'camera' | 'mic' | 'screen' | 'recipe' | 'poll' | 'tips'

type Scene = 'main' | 'recipe' | 'screen' | 'outro'

interface ChatMessage {
  id: string
  username: string
  message: string
  timestamp: Date
}

export function GoLive({ initialStreamKey, initialStreamId, initialPlaybackId, initialVideoId, isAlreadyLive, restreamAddOn, streamingEnabled }: GoLiveProps) {
  if (!streamingEnabled) {
    return (
      <div className="max-w-lg">
        <div className="bg-panel border border-raised rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-signal/10 border border-signal/20 flex items-center justify-center mx-auto mb-5">
            <Radio className="w-7 h-7 text-signal" />
          </div>
          <h2 className="text-xl font-serif font-bold text-ice mb-2">Live Streaming Coming Soon</h2>
          <p className="text-mid text-sm leading-relaxed mb-6">
            Live streaming is rolling out to ChefHub chefs shortly. We&apos;ll notify you by email as soon as your account is enabled.
          </p>
          <div className="bg-bg border border-raised rounded-xl p-4 text-left space-y-3 mb-6">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">What you&apos;ll be able to do</p>
            {[
              'Stream live cooking sessions directly from OBS or your phone',
              'Accept tips and interact with viewers in real time',
              'Stream to Twitch, YouTube, and Instagram simultaneously',
              'Replay saved automatically to your content library',
            ].map(item => (
              <div key={item} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-signal mt-1.5 shrink-0" />
                <p className="text-sm text-mid">{item}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted font-mono">In the meantime, you can upload pre-recorded videos from your studio.</p>
        </div>
      </div>
    )
  }
  const [mode, setMode] = useState<'setup' | 'live'>(isAlreadyLive ? 'live' : 'setup')
  const [streamTitle, setStreamTitle] = useState('')
  const [category, setCategory] = useState('')
  const [language, setLanguage] = useState('English')
  const [accessLevel, setAccessLevel] = useState<AccessLevel>('public')
  const [streamKey, setStreamKey] = useState(initialStreamKey ?? '')
  const [streamId, setStreamId] = useState(initialStreamId ?? '')
  const [videoId, setVideoId] = useState<string | null>(initialVideoId)
  const [playbackId, setPlaybackId] = useState<string | null>(initialPlaybackId)
  const [keyVisible, setKeyVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const [rtmpCopied, setRtmpCopied] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [goingLive, setGoingLive] = useState(false)
  const [goLiveError, setGoLiveError] = useState<string | null>(null)
  const [endingStream, setEndingStream] = useState(false)
  const [multistreamEnabled, setMultistreamEnabled] = useState<Record<string, boolean>>({})
  const [tags, setTags] = useState<string[]>([])
  const [thumbnail, setThumbnail] = useState<File | null>(null)

  // Control room state
  const [controls, setControls] = useState<Record<ControlToggle, boolean>>({
    camera: true, mic: true, screen: false, recipe: false, poll: false, tips: true,
  })
  const [activeScene, setActiveScene] = useState<Scene>('main')
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [pinnedMessage, setPinnedMessage] = useState<string | null>(null)
  const [viewerCount, setViewerCount] = useState(0)
  const [tipTotal, setTipTotal] = useState(0)

  // Timer
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null)

  useEffect(() => {
    if (mode === 'live') {
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [mode])

  useEffect(() => {
    if (mode !== 'live' || !videoId) return
    const supabase = createClient()
    const channel = supabase.channel(`live-chat:${videoId}`, {
      config: { broadcast: { self: true } },
    })
    channel
      .on('broadcast', { event: 'message' }, ({ payload }) => {
        const msg = payload as { id: string; username: string; text: string; isChef: boolean; ts: number }
        setChatMessages(prev => [...prev.slice(-199), {
          id: msg.id,
          username: msg.username,
          message: msg.text,
          timestamp: new Date(msg.ts),
        }])
      })
      .subscribe()
    channelRef.current = channel
    return () => { supabase.removeChannel(channel) }
  }, [mode, videoId])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  function formatElapsed(secs: number) {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  async function copyStreamKey() {
    if (!streamKey) return
    await navigator.clipboard.writeText(streamKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function copyRtmpUrl() {
    await navigator.clipboard.writeText('rtmps://global-live.mux.com:443/app')
    setRtmpCopied(true)
    setTimeout(() => setRtmpCopied(false), 2000)
  }

  async function regenerateKey() {
    setRegenerating(true)
    try {
      const res = await fetch('/api/mux/regenerate-key', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to regenerate key')
      setStreamKey(data.stream_key)
      setStreamId(data.stream_id)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to regenerate key')
    } finally {
      setRegenerating(false)
    }
  }

  async function handleGoLive() {
    if (!streamTitle.trim()) return
    setGoingLive(true)
    setGoLiveError(null)
    try {
      const res = await fetch('/api/mux/create-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: streamTitle, access: accessLevel }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to start stream')
      setStreamKey(data.stream_key)
      setStreamId(data.stream_id)
      setVideoId(data.video_id)
      setPlaybackId(data.playback_id ?? null)
      setMode('live')
    } catch (err) {
      setGoLiveError(err instanceof Error ? err.message : 'Failed to start stream')
    } finally {
      setGoingLive(false)
    }
  }

  async function handleEndStream() {
    setEndingStream(true)
    try {
      await fetch('/api/mux/end-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stream_id: streamId }),
      })
      setMode('setup')
      setElapsed(0)
      setChatMessages([])
      setVideoId(null)
      setPlaybackId(null)
    } finally {
      setEndingStream(false)
    }
  }

  function sendChatMessage() {
    const text = chatInput.trim()
    if (!text || !channelRef.current) return
    channelRef.current.send({
      type: 'broadcast',
      event: 'message',
      payload: {
        id: crypto.randomUUID(),
        username: 'Chef',
        text,
        isChef: true,
        ts: Date.now(),
      },
    })
    setChatInput('')
  }

  function toggleControl(key: ControlToggle) {
    setControls((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  // --- SETUP STATE ---
  if (mode === 'setup') {
    const preflightItems = [
      { label: 'Camera', status: 'ready' as const },
      { label: 'Microphone', status: 'ready' as const },
      { label: 'Internet', status: 'ready' as const },
      { label: 'Thumbnail', status: thumbnail ? 'ready' as const : 'warn' as const },
    ]

    return (
      <div className="max-w-2xl space-y-6">
        {/* Stream title */}
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Stream title <span className="text-red">*</span>
          </label>
          <input
            value={streamTitle}
            onChange={(e) => setStreamTitle(e.target.value)}
            placeholder="Sunday Sauce — Nonnas Secret Gravy Recipe"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>

        {/* Category + Language */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
            >
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        {/* Thumbnail */}
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Thumbnail <span className="text-muted">(1280×720 recommended)</span>
          </label>
          <label className={cn(
            'flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors',
            thumbnail ? 'border-green/40 bg-green/5' : 'border-raised hover:border-slate'
          )}>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)}
            />
            {thumbnail ? (
              <span className="text-green text-sm">{thumbnail.name}</span>
            ) : (
              <span className="text-muted text-sm">Click to upload thumbnail</span>
            )}
          </label>
        </div>

        {/* Access control */}
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
            Access
          </label>
          <div className="flex gap-2">
            {(
              [
                { value: 'public', label: 'Public' },
                { value: 'subscribers', label: 'Subscribers only' },
                { value: 'ticket_holders', label: 'Ticket holders' },
              ] as const
            ).map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setAccessLevel(value)}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm border transition-colors',
                  accessLevel === value
                    ? 'bg-signal/10 border-signal/40 text-signal'
                    : 'bg-panel border-raised text-mid hover:text-ice'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Pre-flight checklist */}
        <div className="bg-panel border border-raised rounded-xl p-4">
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Pre-flight checklist</p>
          <div className="space-y-2">
            {preflightItems.map(({ label, status }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-ice">{label}</span>
                <span className={cn(
                  'text-xs font-mono px-2 py-0.5 rounded',
                  status === 'ready'
                    ? 'text-green bg-green/10'
                    : 'text-amber bg-amber/10'
                )}>
                  {status === 'ready' ? '✓ Ready' : '⚠ Missing'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stream key */}
        <div className="bg-panel border border-raised rounded-xl p-4 space-y-3">
          <p className="text-xs font-mono text-muted uppercase tracking-wider">Stream key (RTMP)</p>
          <div className="flex gap-2">
            <input
              type={keyVisible ? 'text' : 'password'}
              value={streamKey || 'Generate a stream key below'}
              readOnly
              className="flex-1 min-w-0 bg-bg border border-raised rounded-lg px-3 py-2 text-ice text-sm font-mono focus:outline-none"
            />
            <button
              onClick={() => setKeyVisible((v) => !v)}
              className="shrink-0 px-3 py-2 bg-raised border border-raised rounded-lg text-mid hover:text-ice transition-colors"
              aria-label={keyVisible ? 'Hide key' : 'Show key'}
            >
              {keyVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={copyStreamKey}
              disabled={!streamKey}
              className="shrink-0 px-3 py-2 bg-raised border border-raised rounded-lg text-mid hover:text-ice transition-colors disabled:opacity-40"
              aria-label="Copy stream key"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <button
            onClick={regenerateKey}
            disabled={regenerating}
            className="flex items-center gap-2 text-sm text-signal hover:text-sky transition-colors"
          >
            {regenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Regenerate key
          </button>
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted flex-1 min-w-0 truncate">
              RTMP: <span className="font-mono text-mid">rtmps://global-live.mux.com:443/app</span>
            </p>
            <button
              onClick={copyRtmpUrl}
              className="shrink-0 p-1.5 bg-raised border border-raised rounded-lg text-mid hover:text-ice transition-colors"
              aria-label="Copy RTMP URL"
            >
              {rtmpCopied ? <Check className="w-3.5 h-3.5 text-green" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Multistream */}
        <div className="bg-panel border border-raised rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-mono text-muted uppercase tracking-wider">Multistream</p>
            {!restreamAddOn && (
              <span className="text-xs font-mono text-amber bg-amber/10 px-2 py-0.5 rounded">
                Add-on required
              </span>
            )}
          </div>
          {restreamAddOn ? (
            <div className="space-y-2">
              {MULTISTREAM_PLATFORMS.map((platform) => (
                <label key={platform} className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm text-ice">{platform}</span>
                  <button
                    type="button"
                    onClick={() => setMultistreamEnabled((prev) => ({ ...prev, [platform]: !prev[platform] }))}
                    className={cn(
                      'w-10 h-6 rounded-full transition-colors relative',
                      multistreamEnabled[platform] ? 'bg-signal' : 'bg-raised'
                    )}
                  >
                    <span className={cn(
                      'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                      multistreamEnabled[platform] ? 'translate-x-5' : 'translate-x-1'
                    )} />
                  </button>
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-mid">
              Stream to Twitch, YouTube, Instagram, and Facebook simultaneously.{' '}
              <a href="/studio/settings" className="text-signal hover:text-sky transition-colors">
                Upgrade to add multistream →
              </a>
            </p>
          )}
        </div>

        {/* Go Live error */}
        {goLiveError && (
          <div className="p-3 bg-red/10 border border-red/30 rounded-lg text-red text-sm font-mono">
            {goLiveError}
          </div>
        )}

        {/* Go Live button */}
        <button
          onClick={handleGoLive}
          disabled={goingLive || !streamTitle.trim()}
          className="w-full flex items-center justify-center gap-2 py-3 bg-red text-white rounded-xl text-base font-sans font-medium hover:bg-red/90 transition-colors disabled:opacity-50"
        >
          {goingLive ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Radio className="w-5 h-5" />
          )}
          {goingLive ? 'Starting stream…' : 'Go Live'}
        </button>
      </div>
    )
  }

  // --- LIVE CONTROL ROOM ---
  return (
    <div className="space-y-4">
      {/* Live banner */}
      <div className="flex items-center gap-4 bg-red/10 border border-red/20 rounded-xl px-4 py-3">
        <span className="flex items-center gap-2 text-red font-mono text-sm font-medium">
          <span className="w-2 h-2 rounded-full bg-red animate-pulse-slow" />
          LIVE
        </span>
        <span className="text-ice font-medium truncate">{streamTitle}</span>
        <span className="ml-auto text-ice font-mono text-sm">{formatElapsed(elapsed)}</span>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <LiveStat icon={<Eye className="w-4 h-4 text-signal" />} label="Viewers" value={String(viewerCount)} />
        <LiveStat icon={<MessageSquare className="w-4 h-4 text-sky" />} label="Messages" value={String(chatMessages.length)} />
        <LiveStat icon={<DollarSign className="w-4 h-4 text-gold" />} label="Tips" value={`$${(tipTotal / 100).toFixed(2)}`} />
        <LiveStat icon={<Activity className="w-4 h-4 text-green" />} label="Health" value="Good" />
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:h-[520px]">
        {/* Left: Preview + controls */}
        <div className="lg:col-span-3 space-y-3 flex flex-col">
          {/* Preview */}
          <div className="flex-1 bg-deep border border-raised rounded-xl relative overflow-hidden">
            {playbackId ? (
              <>
                <MuxVideoPlayer playbackId={playbackId} isLive autoPlay />
                <span className="absolute top-3 left-3 bg-red text-white text-xs font-mono px-2 py-0.5 rounded flex items-center gap-1 z-20 pointer-events-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-slow" />
                  LIVE
                </span>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted text-sm">Connect OBS to start your stream</p>
              </div>
            )}
          </div>

          {/* Control bar */}
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { key: 'camera' as const, icon: Camera, label: 'Camera' },
                { key: 'mic' as const, icon: Mic, label: 'Mic' },
                { key: 'screen' as const, icon: Monitor, label: 'Screen' },
                { key: 'recipe' as const, icon: BookOpen, label: 'Recipe' },
                { key: 'poll' as const, icon: BarChart2, label: 'Poll' },
                { key: 'tips' as const, icon: Gift, label: 'Tips' },
              ]
            ).map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => toggleControl(key)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors',
                  controls[key]
                    ? 'bg-signal/10 border-signal/40 text-signal'
                    : 'bg-panel border-raised text-mid hover:text-ice'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Scene switcher */}
          <div className="flex gap-2">
            {(
              [
                { key: 'main' as const, label: 'Main cam' },
                { key: 'recipe' as const, label: 'Recipe overlay' },
                { key: 'screen' as const, label: 'Screen share' },
                { key: 'outro' as const, label: 'Outro' },
              ]
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveScene(key)}
                className={cn(
                  'flex-1 py-2 rounded-lg text-xs border font-mono transition-colors',
                  activeScene === key
                    ? 'bg-raised border-slate text-ice'
                    : 'bg-panel border-raised text-muted hover:text-mid'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Chat */}
        <div className="lg:col-span-2 bg-panel border border-raised rounded-xl flex flex-col overflow-hidden min-h-64">
          <div className="px-4 py-3 border-b border-raised shrink-0">
            <p className="text-sm font-medium text-ice">Live Chat</p>
            {pinnedMessage && (
              <p className="text-xs text-amber mt-1 truncate">📌 {pinnedMessage}</p>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
            {chatMessages.length === 0 ? (
              <p className="text-xs text-muted text-center py-8">
                Chat will appear here when viewers join
              </p>
            ) : (
              chatMessages.map((msg) => (
                <div key={msg.id} className="group">
                  <span className="text-xs font-medium text-signal">{msg.username}</span>
                  <span className="text-xs text-ice ml-1.5">{msg.message}</span>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-raised shrink-0 flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendChatMessage() }}
              placeholder="Send a message…"
              className="flex-1 bg-bg border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
            />
            <button
              onClick={sendChatMessage}
              className="px-3 py-2 bg-signal text-white rounded-lg text-sm hover:bg-signal/90 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* End stream */}
      <div className="flex justify-end">
        <button
          onClick={handleEndStream}
          disabled={endingStream}
          className="flex items-center gap-2 px-5 py-2.5 bg-red/10 border border-red/30 text-red rounded-xl text-sm font-sans hover:bg-red/20 transition-colors disabled:opacity-50"
        >
          {endingStream ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Square className="w-4 h-4 fill-current" />
          )}
          {endingStream ? 'Ending stream…' : 'End stream'}
        </button>
      </div>
    </div>
  )
}

function LiveStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-panel border border-raised rounded-xl p-3">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs font-mono text-muted uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-xl font-serif font-bold text-ice">{value}</p>
    </div>
  )
}
