# ChefHub API Reference

**Base URL:** `https://chefhub.com`  
**Auth:** Authenticated routes require a valid Supabase session cookie.  
**Body:** JSON (`Content-Type: application/json`) unless marked FormData.  
**Money:** All amounts in cents. `500` = $5.00.

---

## Applications

### POST /api/apply
Submit a chef application. Public.

```json
{
  "full_name": "Marcus Rivera",
  "email": "marcus@example.com",
  "location": "Minneapolis, MN",
  "cuisine_types": ["Mexican", "Fusion"],
  "instagram_handle": "marcuscooks",
  "offers_streaming": true,
  "offers_in_home": true,
  "offers_popup": false
}
```
```json
{ "ok": true }
```

---

## Recruitment (Admin)

### GET /api/admin/recruitment/:id
Fetch a single application.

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

### PATCH /api/admin/recruitment/:id
Update application fields.

```json
{ "fit_score": 88, "instagram_handle": "marcuscooks" }
```
```json
{ "ok": true }
```

### POST /api/admin/recruitment/score/:id
Trigger AI scoring.

```json
{ "score": 82, "notes": "Strong local presence..." }
```

### POST /api/admin/recruitment/call/:id
Initiate a Bland.ai screening call.

```json
{ "phone": "6125550100" }
```
```json
{ "ok": true, "call_id": "bland_abc123" }
```

### POST /api/admin/recruitment/checkr/:id
Initiate a Checkr background check.

```json
{ "ok": true, "candidate_id": "chkr_abc", "report_id": "chkr_rpt_xyz" }
```

### POST /api/admin/recruitment/approve/:id
Approve the applicant and create their chef account.

```json
{ "ok": true, "slug": "marcus-rivera" }
```

### POST /api/admin/recruitment/decline/:id
Decline the application.

```json
{ "reason": "Not enough local experience." }
```
```json
{ "ok": true }
```

---

## Bookings

### POST /api/bookings/create
Create a booking request. Auth required.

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
```json
{ "bookingId": "uuid", "depositCents": 5000, "totalCents": 35000 }
```

### PATCH /api/bookings/:id
Update booking details. Chef only.

```json
{ "chef_notes": "Will bring extra cookware" }
```
```json
{ "success": true }
```

### POST /api/bookings/:id/confirm
Confirm a pending booking. Chef only.

```json
{ "success": true }
```

### POST /api/bookings/:id/decline
Decline a booking. Chef only.

```json
{ "success": true }
```

### POST /api/bookings/:id/complete
Mark complete and trigger payout. Chef only.

```json
{ "success": true }
```

### POST /api/bookings/:id/message
Send a message in a booking thread. Auth required.

```json
{ "body": "Can we push the start time to 7pm?" }
```
```json
{ "message": { "id": "uuid", "body": "...", "created_at": "..." } }
```

### GET /api/bookings/:id/message
Fetch booking messages. Auth required.

```json
{ "messages": [...], "otherPartyReadAt": "2026-04-17T12:00:00Z" }
```

### POST /api/bookings/:id/read
Mark messages as read. Auth required.

```json
{ "ok": true }
```

### POST /api/bookings/:id/photos
Upload a booking photo. Auth required. FormData: `photo` (JPEG/PNG/WebP, max 10MB).

```json
{ "url": "https://..." }
```

### DELETE /api/bookings/:id/photos
Remove a booking photo. Auth required.

```json
{ "url": "https://..." }
```
```json
{ "success": true }
```

---

## Chef

### GET /api/chef/:id/access
Check viewer's access level. Optional auth. Query: `?video_id=uuid`

```json
{
  "has_channel_sub": true,
  "has_platform_sub": false,
  "video_access": true
}
```

### GET /api/chef/:id/stripe-account
Get chef's Stripe Connect account ID. Public.

```json
{ "stripe_account_id": "acct_abc123" }
```

---

## Live Streaming

### POST /api/mux/create-stream
Create a Mux live stream. Approved chef only.

```json
{ "title": "Sunday Pasta Night", "access": "public" }
```
`access`: `public` | `subscribers` | `ticket_holders`

```json
{ "stream_id": "...", "stream_key": "...", "playback_id": "...", "video_id": "uuid" }
```

### POST /api/mux/end-stream
End an active stream. Approved chef only.

```json
{ "stream_id": "mux_stream_abc" }
```
```json
{ "success": true }
```

### POST /api/mux/regenerate-key
Regenerate stream key. Approved chef only.

```json
{ "stream_key": "...", "stream_id": "..." }
```

---

## Video Upload

### POST /api/studio/create-upload
Create a Mux direct upload. Returns an upload URL. Approved chef only.

```json
{
  "title": "Handmade Pasta from Scratch",
  "description": "Learn fresh pasta technique.",
  "cuisine": "Italian",
  "tier": "free",
  "price_cents": null
}
```
`tier`: `free` | `signature` | `tasting` | `feature` | `reserved`

```json
{ "uploadUrl": "https://direct-uploads.mux.com/...", "videoId": "uuid" }
```

Then `PUT` the video file directly to `uploadUrl`. Mux fires `video.asset.ready` webhook when processing completes.

---

## Notifications

### POST /api/notifications/read
Mark notifications as read. Auth required. Omit `ids` to mark all read.

```json
{ "ids": ["uuid1", "uuid2"] }
```
```json
{ "ok": true }
```

---

## Shop

### GET /api/shop
Fetch shop listings. Public. Query: `?section=featured|fresh|partners`

```json
{ "featured": [...], "fresh": [...], "partners": [...] }
```

### GET /api/shop/brands
Fetch all partner brands. Public.

```json
{ "brands": [...] }
```

### POST /api/shop/click/:id
Track a shop item click. Optional auth.

```json
{ "session_id": "anon_session_abc" }
```
```json
{ "ok": true }
```

---

## Payments

### POST /api/stripe/create-payment-intent
Create a payment intent. Auth required.

```json
{
  "mode": "tip",
  "amount_cents": 1000,
  "chef_id": "uuid",
  "chef_stripe_account_id": "acct_abc",
  "message": "Great stream!"
}
```
`mode`: `tip` | `unlock` | `ticket` | `class_ticket` | `merch`

```json
{ "clientSecret": "pi_abc_secret_xyz" }
```

### POST /api/stripe/create-subscription
Create a subscription. Auth required.

Platform:
```json
{ "type": "platform", "tier": "monthly_9" }
```
`tier`: `monthly_9` | `monthly_13`

Channel:
```json
{
  "type": "channel",
  "chef_id": "uuid",
  "chef_stripe_account_id": "acct_abc",
  "price_cents": 999
}
```
```json
{ "subscriptionId": "sub_abc", "clientSecret": "seti_abc_secret_xyz" }
```

### POST /api/stripe/checkout
Create a checkout session for merch. Auth required.

```json
{
  "mode": "chef",
  "items": [{ "merch_id": "uuid", "qty": 2 }],
  "chef_id": "uuid"
}
```
`mode`: `common` | `chef`

```json
{ "clientSecret": "cs_abc_secret_xyz" }
```

### POST /api/stripe/create-connect-account
Start Stripe Connect onboarding. Approved chef only.

```json
{ "url": "https://connect.stripe.com/..." }
```

---

## Popups

### POST /api/popups/create
Create a popup event. Approved chef only.

```json
{
  "title": "Taco Tuesday Popup",
  "location": "124 1st Ave N, Minneapolis MN",
  "event_date": "2026-05-20T19:00:00Z",
  "ticket_price_cents": 8500,
  "total_seats": 24,
  "wine_pairing_available": true,
  "wine_pairing_price_cents": 2500
}
```
```json
{ "popupId": "uuid" }
```

---

## Nutrition & Recipes

### GET /api/nutrition/search
Search USDA food database. Public. Query: `?q=chicken+breast`

```json
{ "results": [{ "fdc_id": 123, "name": "...", "calories": 165, "protein_g": 31 }] }
```

### POST /api/recipes/:id/cook-this
Get a grocery redirect link. Optional auth.

```json
{ "provider": "instacart", "servings_multiplier": 2 }
```
`provider`: `instacart` | `doordash`

```json
{ "redirectUrl": "https://instacart.com/..." }
```

---

## Studio

### POST /api/studio/parse-recipe
Parse raw recipe text into structured data. Approved chef only.

```json
{ "text": "Pasta Carbonara\n\n2 eggs\n100g pancetta\n..." }
```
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

### POST /api/studio/import-listing/url
Import a partner product listing. Chef or Admin.

```json
{
  "url": "https://madeincookware.com/products/...",
  "category": "cookware",
  "brand": "Made In"
}
```
```json
{ "ok": true }
```

### POST /api/studio/import-listing/csv
Bulk import listings from CSV. Admin only. FormData: `file` (CSV, max 2MB, 100 rows), `category`, `brand`.

```json
{ "ok": true, "count": 42, "skipped": 3 }
```

---

## Transform

### POST /api/transform/setup
Set up health profile. Auth required.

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
`sex`: `male` | `female` | `other`  
`activity_level`: `sedentary` | `light` | `moderate` | `active` | `very_active`

```json
{ "daily_points_budget": 42 }
```

### POST /api/transform/food-log
Log a meal. Auth required.

```json
{
  "logged_date": "2026-04-17",
  "meal_type": "lunch",
  "food_name": "Grilled Chicken Breast",
  "usda_fdc_id": 331960,
  "servings": 1.5,
  "calories": 248,
  "protein_g": 46.5,
  "fat_g": 5.4
}
```
`meal_type`: `breakfast` | `lunch` | `dinner` | `snack`

```json
{ "id": "uuid", "points": 8 }
```

### PATCH /api/transform/food-log/:id
Update servings. Auth required.

```json
{ "servings": 2 }
```
```json
{ "servings": 2, "points": 11 }
```

### DELETE /api/transform/food-log/:id
Delete a food log entry. Auth required. Returns `204 No Content`.

### GET /api/transform/today
Fetch today's log and totals. Auth required.

```json
{ "profile": {...}, "logs": [...], "pointsUsed": 28, "today": "2026-04-17" }
```

### GET /api/transform/community
Fetch community challenge stats. Public.

```json
{ "participants": 142, "totalLbsLost": 318.5 }
```

---

## Quests

### GET /api/quest/daily
Fetch today's daily quests. Public.

```json
{ "quests": [...] }
```

### POST /api/quest/complete
Mark a quest completed. Auth required.

```json
{
  "quest_key": "watch_live_stream",
  "quest_type": "daily_platform",
  "chef_id": "uuid"
}
```
`quest_type`: `daily_platform` | `chef_channel` | `chef_skill` | `platform_skill` | `tutorial`

```json
{ "xp_earned": 50, "chef_boosted": true }
```

### GET /api/quest/progress
Fetch XP and level. Auth required.

```json
{ "platformXp": 1200, "level": 5, "completedToday": ["watch_live_stream"] }
```

### POST /api/quest/equipment
Equip items to slots. Auth required.

```json
{
  "knife_item_id": "uuid",
  "cookware_item_id": "uuid",
  "apron_item_id": "uuid"
}
```
```json
{ "ok": true }
```

---

## Onboarding

### POST /api/onboarding/complete
Save cuisine preferences. Auth required.

```json
{ "cuisines": ["Italian", "Mexican", "Thai"] }
```
```json
{ "ok": true }
```

---

## Feedback

### POST /api/feedback
Submit feedback. Optional auth.

```json
{ "type": "bug", "subject": "Video freezes on Safari", "body": "..." }
```
`type`: `bug` | `feature` | `praise`

```json
{ "ok": true }
```

### POST /api/admin/feedback/:id/status
Update feedback status. Admin only.

```json
{ "status": "resolved" }
```
`status`: `open` | `resolved`

---

## Contact

### POST /api/contact
Submit a contact form message. Public.

```json
{
  "topic": "partnership",
  "name": "Jane Smith",
  "email": "jane@brandco.com",
  "message": "We'd love to explore a partnership..."
}
```
`topic`: `general` | `chef` | `partnership` | `press` | `other`

```json
{ "ok": true }
```

---

## Webhooks

Webhooks verify HMAC signatures — they cannot be called directly without computing the correct signature from the shared secret.

### POST /api/webhooks/checkr
Header: `x-checkr-signature: <hmac-sha256>`  
`status`: `clear` | `consider` | `suspended` | `dispute` | `pending`

### POST /api/webhooks/bland
Header: `x-bland-signature: <hmac>`

### POST /api/webhooks/mux
Header: `mux-signature: <timestamp-based hmac>`

### POST /api/webhooks/stripe
Header: `stripe-signature: <stripe standard sig>`
