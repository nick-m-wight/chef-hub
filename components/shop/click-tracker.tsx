"use client"

// Fires a POST to /api/shop/click/[id] for partner listing clicks.
// Call logPartnerClick(listingId) before navigating to the external URL.

let _sessionId: string | null = null
function getSessionId(): string {
  if (!_sessionId) {
    _sessionId = Math.random().toString(36).slice(2)
  }
  return _sessionId
}

export async function logPartnerClick(listingId: string): Promise<void> {
  try {
    await fetch(`/api/shop/click/${listingId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: getSessionId() }),
    })
  } catch {
    // Non-fatal
  }
}
