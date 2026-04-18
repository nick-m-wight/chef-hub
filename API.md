# ChefHub API Reference

Base URL: `https://chefhub.com`

All POST/PATCH bodies are JSON (`Content-Type: application/json`) unless noted as FormData.  
Authenticated routes require a valid Supabase session cookie (set automatically by the browser client).

---

## Console Quickstart

Paste the `BASE` line first, then any snippet below. Authenticated routes use your existing browser session cookie — run these from a tab where you're already logged in to `chefhub.com` (or swap to `localhost:3000` for local dev).

```js
const BASE = 'https://chefhub.com'  // or 'http://localhost:3000'
const r = async (method, path, body) => {
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  })
  const json = await res.json().catch(() => null)
  console.log(res.status, json)
  return json
}
```

**Public — submit a chef application**  
_No placeholders — values are test data, swap any field to test variations._
```js
await r('POST', '/api/apply', {
  full_name: 'Marcus Rivera', email: 'marcus@example.com',
  location: 'Minneapolis, MN', cuisine_types: ['Mexican','Fusion'],
  instagram_handle: 'marcuscooks', offers_streaming: true,
  offers_in_home: true, offers_popup: false
})
```

**Public — submit feedback**  
_`type` must be `bug` | `feature` | `praise`. Edit `subject` and `body` freely._
```js
await r('POST', '/api/feedback', {
  type: 'bug', subject: 'Video player freezes on Safari',
  body: 'Freezes after ~5 min on Safari 17'
})
```

**Auth — send a tip (get a PaymentIntent client secret)**  
_Replace `chef_id` with a real chef UUID from the `chefs` table. Replace `chef_stripe_account_id` with the chef's `acct_xxx` value from Stripe or the `stripe_account_id` column. `amount_cents` is in cents (500 = $5)._
```js
await r('POST', '/api/stripe/create-payment-intent', {
  mode: 'tip', amount_cents: 500,
  chef_id: '<chef-uuid>', chef_stripe_account_id: 'acct_abc',
  message: 'Great stream!'
})
```

**Auth — complete a quest**  
_Replace `chef_id` with a real chef UUID. `quest_key` must match a key in the `quests` table (e.g. `watch_live_stream`, `leave_tip`). `quest_type` controls XP category._
```js
await r('POST', '/api/quest/complete', {
  quest_key: 'watch_live_stream',
  quest_type: 'daily_platform',
  chef_id: '<chef-uuid>'
})
```

**Auth — log a meal**  
_`logged_date` auto-fills to today. `usda_fdc_id` comes from `/api/nutrition/search`. Macro fields are optional but affect point calculation._
```js
await r('POST', '/api/transform/food-log', {
  logged_date: new Date().toISOString().slice(0,10),
  meal_type: 'lunch', food_name: 'Grilled Chicken Breast',
  usda_fdc_id: 331960, servings: 1.5,
  calories: 248, protein_g: 46.5, fat_g: 5.4,
  sat_fat_g: 1.5, sugar_g: 0, fiber_g: 0
})
```

**Auth — create a booking request**  
_Replace `chef_id` with a real chef UUID. `booking_date` is `YYYY-MM-DD`. Response returns `depositCents` and `totalCents` — pass `depositCents` to Stripe to charge the deposit._
```js
await r('POST', '/api/bookings/create', {
  chef_id: '<chef-uuid>', booking_date: '2026-05-10',
  start_time: '18:00', guest_count: 6,
  address: '123 Lake St, Minneapolis MN 55408',
  menu_notes: 'No shellfish', estimated_hours: 3
})
```

**Admin — score a recruitment application**  
_Replace `<applicant-id>` with the UUID from the `chef_applications` table. Must be logged in as admin._
```js
await r('POST', '/api/admin/recruitment/score/<applicant-id>')
```

**Dev only — simulate Checkr background check cleared**  
_Replace `<applicant-id>` with the UUID from the `chef_applications` table. Sets `checkr_status: 'clear'` and advances stage to `'checked'`. Only works in local dev — blocked in production._
```js
await fetch('/api/dev/recruitment', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ type: 'simulate_checkr_clear', id: '<applicant-id>' })
}).then(r => r.json()).then(console.log)
```

---

## Recruitment & Applications

### POST /api/apply
Public. Submit a chef application.
```json
{
  "full_name": "Marcus Rivera",
  "email": "marcus@example.com",
  "location": "Minneapolis, MN",
  "cuisine_types": ["Mexican", "Fusion"],
  "instagram_handle": "marcuscooks",
  "tiktok_handle": null,
  "youtube_handle": null,
  "offers_streaming": true,
  "offers_in_home": true,
  "offers_popup": false
}
```
Response: `{ "ok": true }`

---

### GET /api/admin/recruitment/:id
Admin. Fetch a single application.

Response:
```json
{
  "id": "uuid",
  "full_name": "Marcus Rivera",
  "email": "marcus@example.com",
  "stage": "scored",
  "fit_score": 82,
  "checkr_status": "pending",
  "decline_reason": null
}
```

---

### PATCH /api/admin/recruitment/:id
Admin. Update application fields.
```json
{
  "instagram_handle": "marcuscooks",
  "fit_score": 88
}
```
Response: `{ "ok": true }`

---

### POST /api/admin/recruitment/score/:id
Admin. Trigger AI scoring of the application.

Response: `{ "score": 82, "notes": "..." }`

---

### POST /api/admin/recruitment/call/:id
Admin. Initiate a Bland.ai screening call.
```json
{ "phone": "6125550100" }
```
Response: `{ "ok": true, "call_id": "bland_abc123" }`

---

### POST /api/admin/recruitment/checkr/:id
Admin. Initiate a Checkr background check.

Response: `{ "ok": true, "candidate_id": "chkr_abc", "report_id": "chkr_rpt_xyz" }`

---

### POST /api/admin/recruitment/approve/:id
Admin. Approve the applicant and create their chef profile.

Response: `{ "ok": true, "slug": "marcus-rivera" }`

---

### POST /api/admin/recruitment/decline/:id
Admin. Decline the application.
```json
{ "reason": "Not enough local experience." }
```
Response: `{ "ok": true }`

---

## Bookings

### POST /api/bookings/create
Authenticated viewer. Create a new booking request.
```json
{
  "chef_id": "uuid",
  "booking_date": "2026-05-10",
  "start_time": "18:00",
  "guest_count": 6,
  "address": "123 Lake St, Minneapolis MN 55408",
  "menu_notes": "No shellfish",
  "estimated_hours": 3
}
```
Response: `{ "bookingId": "uuid", "depositCents": 5000, "totalCents": 35000 }`

---

### PATCH /api/bookings/:id
Chef. Update booking details.
```json
{
  "menu_notes": "Updated menu",
  "chef_notes": "Will bring extra cookware"
}
```
Response: `{ "success": true }`

---

### POST /api/bookings/:id/confirm
Chef. Confirm a pending booking.

Response: `{ "success": true }`

---

### POST /api/bookings/:id/decline
Chef. Decline a booking.

Response: `{ "success": true }`

---

### POST /api/bookings/:id/complete
Chef. Mark a booking as completed (triggers payout).

Response: `{ "success": true }`

---

### POST /api/bookings/:id/message
Authenticated. Send a message in a booking thread.
```json
{ "body": "Can we push the start time to 7pm?" }
```
Response: `{ "message": { "id": "uuid", "sender_id": "uuid", "body": "...", "created_at": "..." } }`

---

### GET /api/bookings/:id/message
Authenticated. Fetch booking messages.

Response: `{ "messages": [...], "otherPartyReadAt": "2026-04-17T12:00:00Z" }`

---

### POST /api/bookings/:id/read
Authenticated. Mark booking messages as read.

Response: `{ "ok": true }`

---

### POST /api/bookings/:id/photos
Authenticated. Upload a booking photo. FormData body.
```
Content-Type: multipart/form-data
Field: photo (JPEG/PNG/WebP, max 10MB)
```
Response: `{ "url": "https://..." }`

---

### DELETE /api/bookings/:id/photos
Authenticated. Remove a booking photo.
```json
{ "url": "https://..." }
```
Response: `{ "success": true }`

---

## Chef Profile

### GET /api/chef/:id/access
Optional auth. Check viewer's access level for a chef's content.

Query: `?video_id=uuid` (optional)

Response:
```json
{
  "chef_id": "uuid",
  "viewer_id": "uuid",
  "has_channel_sub": true,
  "has_platform_sub": false,
  "channel_sub_expires": "2026-06-01T00:00:00Z",
  "platform_sub_expires": null,
  "video_access": true
}
```

---

### GET /api/chef/:id/stripe-account
Public. Get the chef's Stripe Connect account ID.

Response: `{ "stripe_account_id": "acct_abc123" }`

---

## Live Streaming

### POST /api/mux/create-stream
Approved chef. Create a new Mux live stream.
```json
{
  "title": "Sunday Pasta Night",
  "access": "public"
}
```
`access` values: `public` | `subscribers` | `ticket_holders`

Response: `{ "stream_id": "...", "stream_key": "...", "playback_id": "...", "video_id": "uuid" }`

---

### POST /api/mux/end-stream
Approved chef. End an active stream.
```json
{ "stream_id": "mux_stream_abc" }
```
Response: `{ "success": true }`

---

### POST /api/mux/regenerate-key
Approved chef. Regenerate the stream key.

Response: `{ "stream_key": "...", "stream_id": "..." }`

---

## Notifications

### POST /api/notifications/read
Authenticated. Mark notifications as read.
```json
{ "ids": ["uuid1", "uuid2"] }
```
Omit `ids` to mark all unread as read.

Response: `{ "ok": true }`

---

## Shop & Merch

### GET /api/shop
Public. Fetch shop listings.

Query: `?section=featured` | `?section=fresh` | `?section=partners` | (none for all)

Response: `{ "featured": [...], "fresh": [...], "partners": [...] }`

---

### GET /api/shop/brands
Public. Fetch all partner brands.

Response: `{ "brands": [...] }`

---

### POST /api/shop/click/:id
Optional auth. Track a shop item click.
```json
{ "session_id": "anon_session_abc" }
```
Response: `{ "ok": true }`

---

## Payments & Stripe

### POST /api/stripe/create-payment-intent
Authenticated. Create a payment intent for tips, unlocks, tickets, or merch.
```json
{
  "mode": "tip",
  "amount_cents": 1000,
  "chef_id": "uuid",
  "chef_stripe_account_id": "acct_abc",
  "message": "Great stream!"
}
```
`mode` values: `tip` | `unlock` | `ticket` | `class_ticket` | `merch`

Response: `{ "clientSecret": "pi_abc_secret_xyz" }`

---

### POST /api/stripe/create-subscription
Authenticated. Create a platform or channel subscription.

Platform tier:
```json
{ "type": "platform", "tier": "monthly_9" }
```
`tier` values: `monthly_9` | `monthly_13`

Channel sub:
```json
{
  "type": "channel",
  "chef_id": "uuid",
  "chef_name": "Marcus Rivera",
  "chef_stripe_account_id": "acct_abc",
  "price_cents": 999
}
```
Response: `{ "subscriptionId": "sub_abc", "clientSecret": "seti_abc_secret_xyz" }`

---

### POST /api/stripe/checkout
Authenticated. Create a Stripe checkout session for merch cart.
```json
{
  "mode": "chef",
  "items": [{ "merch_id": "uuid", "qty": 2 }],
  "chef_id": "uuid"
}
```
`mode` values: `common` | `chef`

Response: `{ "clientSecret": "cs_abc_secret_xyz" }`

---

### POST /api/stripe/create-connect-account
Approved chef. Start Stripe Connect onboarding.

Response: `{ "url": "https://connect.stripe.com/..." }`

---

## Popups & Events

### POST /api/popups/create
Approved chef. Create a popup event.
```json
{
  "title": "Taco Tuesday Popup",
  "description": "Authentic street tacos, 4 courses",
  "location": "124 1st Ave N, Minneapolis MN",
  "event_date": "2026-05-20T19:00:00Z",
  "ticket_price_cents": 8500,
  "total_seats": 24,
  "wine_pairing_available": true,
  "wine_pairing_price_cents": 2500,
  "is_featured": false
}
```
Response: `{ "popupId": "uuid" }`

---

## Nutrition & Recipes

### GET /api/nutrition/search
Public. Search USDA food database.

Query: `?q=chicken+breast`

Response: `{ "results": [{ "fdc_id": 123, "name": "...", "calories": 165, "protein_g": 31, ... }] }`

---

### POST /api/recipes/:id/cook-this
Optional auth. Get a grocery redirect link for a recipe.
```json
{ "provider": "instacart", "servings_multiplier": 2 }
```
`provider` values: `instacart` | `doordash`

Response: `{ "redirectUrl": "https://instacart.com/..." }`

---

## Studio

### POST /api/studio/parse-recipe
Approved chef. Parse raw recipe text into structured data.
```json
{ "text": "Pasta Carbonara\n\n2 eggs\n100g pancetta\n..." }
```
Response:
```json
{
  "title": "Pasta Carbonara",
  "cuisine": "Italian",
  "prep_time_mins": 10,
  "cook_time_mins": 20,
  "servings": 2,
  "ingredients": [...],
  "steps": [...]
}
```

---

### POST /api/studio/import-listing/url
Chef or Admin. Import a partner product listing from an allowlisted URL.
```json
{
  "url": "https://madeincookware.com/products/...",
  "category": "cookware",
  "brand": "Made In"
}
```
Response: `{ "ok": true }`

---

### POST /api/studio/import-listing/csv
Admin. Bulk import listings from a CSV file. FormData body.
```
Content-Type: multipart/form-data
Field: file (CSV, max 2MB, max 100 rows)
Field: category (optional)
Field: brand (optional)
```
Response: `{ "ok": true, "count": 42, "skipped": 3 }`

---

## Transform (Health Tracker)

### POST /api/transform/setup
Authenticated. Set up or update health profile.
```json
{
  "current_weight_lbs": 185,
  "goal_weight_lbs": 165,
  "height_inches": 70,
  "birth_year": 1990,
  "sex": "male",
  "activity_level": "moderate",
  "is_challenge_participant": true
}
```
`sex` values: `male` | `female` | `other`  
`activity_level` values: `sedentary` | `light` | `moderate` | `active` | `very_active`

Response: `{ "daily_points_budget": 42 }`

---

### POST /api/transform/food-log
Authenticated. Log a meal.
```json
{
  "logged_date": "2026-04-17",
  "meal_type": "lunch",
  "food_name": "Grilled Chicken Breast",
  "usda_fdc_id": 331960,
  "servings": 1.5,
  "calories": 248,
  "protein_g": 46.5,
  "fat_g": 5.4,
  "sat_fat_g": 1.5,
  "sugar_g": 0,
  "fiber_g": 0
}
```
`meal_type` values: `breakfast` | `lunch` | `dinner` | `snack`

Response (201): `{ "id": "uuid", "points": 8 }`

---

### PATCH /api/transform/food-log/:id
Authenticated. Update a food log entry's servings.
```json
{ "servings": 2 }
```
Response: `{ "servings": 2, "points": 11 }`

---

### DELETE /api/transform/food-log/:id
Authenticated. Delete a food log entry.

Response: 204 No Content

---

### GET /api/transform/today
Authenticated. Fetch today's food log and point totals.

Response: `{ "profile": {...}, "logs": [...], "pointsUsed": 28, "today": "2026-04-17" }`

---

### GET /api/transform/community
Public. Fetch community challenge stats.

Response: `{ "participants": 142, "totalLbsLost": 318.5 }`

---

## Gamification (Quest World)

### GET /api/quest/daily
Public. Fetch today's daily quests.

Response: `{ "quests": [...] }`

---

### POST /api/quest/complete
Authenticated. Mark a quest as completed.
```json
{
  "quest_key": "watch_live_stream",
  "quest_type": "daily_platform",
  "chef_id": "uuid"
}
```
`quest_type` values: `daily_platform` | `chef_channel` | `chef_skill` | `platform_skill` | `tutorial`

Response: `{ "xp_earned": 50, "chef_boosted": true }`

---

### GET /api/quest/progress
Authenticated. Fetch XP progress and level.

Response: `{ "completedToday": ["watch_live_stream"], "platformXp": 1200, "chefXp": { "uuid": 300 }, "level": 5 }`

---

### POST /api/quest/unlock-check
Authenticated. Check for newly unlocked items after XP gain.

Response: `{ "newlyUnlocked": [...], "level": 6, "streak": 4 }`

---

### GET /api/quest/items
Public. Fetch all available game items.

Response: `{ "items": [...] }`

---

### GET /api/quest/inventory
Authenticated. Fetch the player's item inventory.

Response: `{ "inventory": [...] }`

---

### GET /api/quest/equipment
Optional auth. Fetch currently equipped items.

Response: `{ "equipment": { "knife": {...}, "cookware": {...}, ... } }`

---

### POST /api/quest/equipment
Authenticated. Equip items to slots.
```json
{
  "knife_item_id": "uuid",
  "cookware_item_id": "uuid",
  "tool_item_id": null,
  "appliance_item_id": null,
  "apron_item_id": "uuid",
  "seasonal_item_id": null
}
```
Response: `{ "ok": true }`

---

### POST /api/quest/opt-in
Authenticated. Opt in or out of Quest World.
```json
{ "opted_in": true }
```
Response: `{ "ok": true }`

---

## Onboarding

### POST /api/onboarding/complete
Authenticated. Save cuisine preferences at end of onboarding flow.
```json
{ "cuisines": ["Italian", "Mexican", "Thai"] }
```
Response: `{ "ok": true }`

---

## Feedback

### POST /api/feedback
Optional auth. Submit product feedback.
```json
{
  "type": "bug",
  "subject": "Video player freezes on Safari",
  "body": "When watching a live stream on Safari 17, the player freezes after ~5 minutes..."
}
```
`type` values: `bug` | `feature` | `praise`

Response: `{ "ok": true }`

---

### POST /api/admin/feedback/:id/status
Admin. Update feedback status.
```json
{ "status": "resolved" }
```
`status` values: `open` | `resolved`

Response: `{ "ok": true }`

---

## Contact

### POST /api/contact
Public. Submit a contact form message.
```json
{
  "topic": "partnership",
  "name": "Jane Smith",
  "email": "jane@brandco.com",
  "message": "We'd love to explore a partnership opportunity..."
}
```
`topic` values: `general` | `chef` | `partnership` | `press` | `other`

Response: `{ "ok": true }`

---

## Webhooks

These endpoints verify request signatures — they cannot be called with plain curl without computing the correct HMAC signature from the shared secret.

### POST /api/webhooks/checkr
Checkr background check status update.

Header: `x-checkr-signature: <hmac-sha256 of raw body using CHECKR_WEBHOOK_SECRET>`
```json
{
  "type": "report.completed",
  "data": {
    "object": {
      "id": "chkr_rpt_xyz",
      "status": "clear",
      "candidate_id": "chkr_cnd_abc"
    }
  }
}
```
`status` values: `clear` | `consider` | `suspended` | `dispute` | `pending`  
`type` values: `report.completed` | `report.updated`

Response: `{ "ok": true }`

---

### POST /api/webhooks/bland
Bland.ai screening call completion.

Header: `x-bland-signature: <hmac of raw body using BLAND_WEBHOOK_SECRET>`

Response: `{ "ok": true }`

---

### POST /api/webhooks/mux
Mux video/stream lifecycle events.

Header: `mux-signature: <timestamp-based hmac using MUX_WEBHOOK_SIGNING_SECRET>`

Response: `{ "received": true }`

---

### POST /api/webhooks/stripe
Stripe payment/subscription events.

Header: `stripe-signature: <stripe standard sig using STRIPE_WEBHOOK_SECRET>`

Response: `{ "received": true }`
