# ChefHub — Next Session Instructions
## Build this next — reads alongside CLAUDE.md

---

## What's Complete (do not rebuild)

- Phase 1–7, Quest World, Admin controls panel ✅
- Merch store + partner listings + studio import ✅
- Chef recruitment pipeline (apply → score → call → background check → approve) ✅

---

## Current Sprint — Live Streaming Polish (`feature/live-streaming-polish`)

### Task 1 — Live indicator on chef profile
When a chef is actively streaming (`videos` row with `is_live=true` and no `ended_at`), show a live badge on their profile page and in any chef card/list components.
- Query for active live video in `getChefBySlug` or the profile page
- Show "LIVE NOW" badge + link to `/watch/[id]`

### Task 2 — Watch page live stream support
The `/watch/[id]` page likely handles VOD. Confirm it handles live Mux streams correctly:
- Uses `mux_playback_id` with Mux's live stream player config
- Shows live indicator / viewer count
- Handles stream ended state gracefully (fallback to VOD replay if recording kept)

### Task 3 — Go-live flow polish
Review `/studio/go-live` for any rough edges:
- Stream key copy UX
- Start/end stream actions wire up correctly to Mux API + DB
- Stream status reflected in real time (polling or Supabase realtime)

### Task 4 — Mux webhook completeness
Review `app/api/webhooks/mux/route.ts` — confirm these events are handled:
- `video.live_stream.active` → mark video `is_live=true`
- `video.live_stream.idle` → mark `is_live=false`, set `ended_at`
- `video.asset.ready` → mark VOD as published with `mux_playback_id`
- Reject unverified signatures with 400

---

## Known Issues (fix before production)

- **PostgREST DESC ordering bug** — `.order(ascending: false)` silently drops rows on this Supabase project. Workaround in place (JS sort). Check project `max-rows` setting in Supabase dashboard.
- **Double invite email** — `inviteUserByEmail` sends a Supabase system email AND `notifyChefApproved` sends a Resend welcome email. Chef gets two emails on approval. Suppress the Supabase one before launch.

---

## Upcoming Sprints

1. ~~Live streaming polish~~ ← current
2. Pre-launch hardening (security audit, rate limiting, error boundaries, env checklist)
3. Notifications system (in-app alerts for viewers — new video from followed chef, etc.)

---

## Brand

- **Chef's Quest** — BLOCKED (iOS trademark conflict, NextGen Reality Pty. Ltd., 2016)
- **Provision** = confirmed section name for Recipes
- **The Gathering Fire** = confirmed homepage name
- Code stays as **ChefHub** until brand is finalized

---

## DO NOT

- Trust client for XP amounts
- Use service role key in client-side code
- Use 30% for merch — it's **15%** (`Math.round(price_cents * 0.85)`)
- Expose `instagram_access_token`, `tiktok_access_token`, `youtube_access_token` to client
- Auto-set `is_approved = true` when approving — founder reviews in `/admin/chefs`
- Show admin/recruitment routes in public nav or studio sidebar
- Use `createClient()` in admin routes — always `createAdminClient()` to bypass RLS
- Use `.order(ascending: false)` with Supabase until PostgREST ordering bug is resolved
