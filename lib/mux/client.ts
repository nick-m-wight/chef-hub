// Mux API client — server-side only, never import in client components

const MUX_BASE = 'https://api.mux.com'

function authHeader(): string {
  const id = process.env.MUX_TOKEN_ID
  const secret = process.env.MUX_TOKEN_SECRET
  if (!id || !secret) throw new Error('MUX_TOKEN_ID and MUX_TOKEN_SECRET are required')
  return 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64')
}

async function muxFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`${MUX_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: authHeader(),
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => res.statusText)
    throw new Error(`Mux API error ${res.status}: ${body}`)
  }
  return res.status === 204 ? null : res.json()
}

export interface MuxLiveStream {
  id: string
  stream_key: string
  playback_ids: Array<{ id: string; policy: string }>
  status: string
}

export async function createLiveStream(): Promise<MuxLiveStream> {
  const data = await muxFetch('/video/v1/live-streams', {
    method: 'POST',
    body: JSON.stringify({
      playback_policy: ['public'],
      new_asset_settings: { playback_policy: ['public'] },
      reconnect_window: 60,
    }),
  })
  return data.data as MuxLiveStream
}

export async function endLiveStream(liveStreamId: string): Promise<void> {
  await muxFetch(`/video/v1/live-streams/${liveStreamId}/complete`, { method: 'PUT' })
}

export async function regenerateStreamKey(liveStreamId: string): Promise<{ stream_key: string }> {
  const data = await muxFetch(`/video/v1/live-streams/${liveStreamId}/reset-stream-key`, {
    method: 'POST',
  })
  return data.data as { stream_key: string }
}

export async function getLiveStream(liveStreamId: string): Promise<MuxLiveStream> {
  const data = await muxFetch(`/video/v1/live-streams/${liveStreamId}`)
  return data.data as MuxLiveStream
}

export async function getLiveStreamStatus(
  liveStreamId: string
): Promise<{ status: string; viewer_count?: number }> {
  const data = await muxFetch(`/video/v1/live-streams/${liveStreamId}`)
  return { status: data.data.status }
}


export interface MuxAsset {
  id: string
  status: string
  duration?: number
  playback_ids?: Array<{ id: string; policy: string }>
}

export async function getAssetsByLiveStreamId(liveStreamId: string): Promise<MuxAsset[]> {
  const data = await muxFetch(`/video/v1/assets?live_stream_id=${encodeURIComponent(liveStreamId)}&limit=10`)
  return (data.data ?? []) as MuxAsset[]
}

export async function deleteAsset(assetId: string): Promise<void> {
  await muxFetch(`/video/v1/assets/${assetId}`, { method: 'DELETE' })
}

export async function deleteLiveStream(streamId: string): Promise<void> {
  await muxFetch(`/video/v1/live-streams/${streamId}`, { method: 'DELETE' })
}

export async function createDirectUpload(videoId: string, corsOrigin: string): Promise<{ uploadId: string; uploadUrl: string }> {
  const data = await muxFetch('/video/v1/uploads', {
    method: 'POST',
    body: JSON.stringify({
      cors_origin: corsOrigin,
      new_asset_settings: {
        playback_policy: ['public'],
        passthrough: videoId,
      },
    }),
  })
  return { uploadId: data.data.id, uploadUrl: data.data.url }
}
