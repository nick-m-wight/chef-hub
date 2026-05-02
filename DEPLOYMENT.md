# ChefHub — Deployment Guide (Vercel Hobby)

## Step 1 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → sign up / log in with GitHub
2. Click **Add New Project** → import `chef-hub` from your GitHub repos
3. Framework auto-detects as **Next.js** — leave all build settings as-is
4. **Do not deploy yet** — add environment variables first (Step 2)

---

## Step 2 — Environment Variables

In Vercel → Project Settings → **Environment Variables**, add the following:

### Supabase
| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |

### Stripe
| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe → Developers → API Keys |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API Keys |
| `STRIPE_WEBHOOK_SECRET` | Set after Step 4 |
| `STRIPE_PLATFORM_MONTHLY_9_PRICE_ID` | Set after Step 3 |
| `STRIPE_PLATFORM_MONTHLY_13_PRICE_ID` | Set after Step 3 |

### Mux
| Variable | Where to get it |
|---|---|
| `MUX_TOKEN_ID` | Mux → Settings → API Access Tokens |
| `MUX_TOKEN_SECRET` | Mux → Settings → API Access Tokens |
| `MUX_WEBHOOK_SIGNING_SECRET` | Set after Step 4 |
| `NEXT_PUBLIC_MUX_ENV_KEY` | Mux → Environments |

### Email
| Variable | Value |
|---|---|
| `RESEND_API_KEY` | resend.com → API Keys |
| `RESEND_FROM` | `ChefHub <noreply@yourdomain.com>` |
| `ADMIN_EMAIL` | Your admin email address |

### Recruitment Pipeline
| Variable | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | console.anthropic.com |
| `BLAND_AI_API_KEY` | bland.ai dashboard |
| `BLAND_AI_WEBHOOK_SECRET` | bland.ai dashboard |
| `CHECKR_API_KEY` | checkr.com dashboard |
| `CHECKR_WEBHOOK_SECRET` | checkr.com dashboard |

### App
| Variable | Value |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `https://yourdomain.com` |
| `NEXT_PUBLIC_QUEST_ENABLED` | `false` (quest mode is deferred to post-MVP — set to `true` to re-enable) |

> **Never set** `DEV_BYPASS_AUTH` in production.

Once all variables are added, click **Deploy**.

---

## Step 3 — Create Stripe Products

In **Stripe Dashboard → Products → Add Product**:

1. Create product **"ChefHub Monthly"**
   - Add price: **$9.00/month** recurring → copy the `price_xxx` ID → set as `STRIPE_PLATFORM_MONTHLY_9_PRICE_ID`
   - Add price: **$13.00/month** recurring → copy the `price_xxx` ID → set as `STRIPE_PLATFORM_MONTHLY_13_PRICE_ID`

Add both price IDs to Vercel env vars, then **Redeploy** (Vercel → Deployments → Redeploy).

---

## Step 4 — Register Webhooks

### Stripe
1. Stripe → Developers → Webhooks → **Add endpoint**
2. URL: `https://yourdomain.com/api/webhooks/stripe`
3. Events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `payment_intent.succeeded`
4. Copy the **Signing Secret** → set as `STRIPE_WEBHOOK_SECRET` in Vercel

### Mux
1. Mux → Settings → Webhooks → **Add endpoint**
2. URL: `https://yourdomain.com/api/webhooks/mux`
3. Copy the **Signing Secret** → set as `MUX_WEBHOOK_SIGNING_SECRET` in Vercel

Redeploy after adding both secrets.

---

## Step 5 — Supabase Configuration

### Run pending migrations
In **Supabase → SQL Editor**, run these in order:

1. `supabase/migrations/20260403000001_onboarding_feedback.sql`
2. `supabase/migrations/20260403000002_feedback_simplify.sql`
3. `supabase/migrations/20260403000003_feedback_praise.sql`

### Enable Realtime for notifications
**Database → Publications → supabase_realtime → Tables → Add table → `notifications`**

### Add redirect URL for auth
**Authentication → URL Configuration → Redirect URLs** → add:
```
https://yourdomain.com/**
```

---

## Step 6 — Custom Domain

1. Vercel → Project → **Settings → Domains** → add your domain
2. Follow the DNS instructions (typically a CNAME record at your registrar)
3. Update `NEXT_PUBLIC_APP_URL` in Vercel env vars to match

---

## Step 7 — CI/CD Security (GitHub Actions)

### Snyk token
Snyk scans run on every push and PR. The workflow is already in `.github/workflows/snyk.yml`.

1. Sign up at [snyk.io](https://snyk.io) (free tier covers Open Source + Code scans)
2. Snyk → Account Settings → Auth Token → copy token
3. GitHub → repo → **Settings → Secrets → Actions** → New secret: `SNYK_TOKEN`
4. GitHub → repo → **Settings → Secrets → Dependabot** → New secret: `SNYK_TOKEN`
   - Dependabot PRs run in an isolated context with separate secret access — both stores are required

### Dependabot
Dependabot is already configured in `.github/dependabot.yml` to open weekly npm update PRs.
No additional setup needed — it runs automatically once the repo is on GitHub.

> **Note:** Major version bumps for `react`, `react-dom`, `@stripe/react-stripe-js`, and `eslint` are ignored by policy — upgrade these manually after reviewing breaking changes.

---

## Estimated Monthly Cost at Launch

| Service | Cost |
|---|---|
| Vercel Hobby | $0 |
| Supabase Free tier | $0 |
| Mux | $0 until streaming starts |
| Stripe | 2.9% + 30¢ per transaction only |
| Domain | ~$1/mo |
| **Total** | **~$1/mo** |

Upgrade Vercel to Pro ($20/mo) and Supabase to Pro ($25/mo) when you have real users.
