# ChefHub - Phase 1 (Foundation)

**Tagline:** "Be the fire that brings us together."

ChefHub is a culinary platform connecting chefs with audiences through live streaming, subscriptions, in-home dinners, popup events, and cook-along kits—think "Twitch meets Airbnb for food."

## 🎯 Phase 1 Status

This is the **Foundation** phase with core infrastructure in place:

- ✅ Next.js 14 with App Router
- ✅ Tailwind CSS with custom design system
- ✅ Supabase (Postgres + Auth + RLS)
- ✅ Complete authentication system
- ✅ UI component library
- ✅ Public pages (Homepage, Watch, Chef Profiles)
- ✅ Role-based dashboards

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database + Auth | Supabase (Postgres + Row Level Security) |
| Styling | Tailwind CSS |
| Language | TypeScript (strict mode) |
| Validation | Zod |
| Forms | React Hook Form |
| Icons | Lucide React |

## 📦 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd chef-hub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Project Settings → API to get your credentials
   - Copy `.env.example` to `.env.local` and fill in your Supabase credentials

4. **Run database migrations**

   Option A - Via Supabase Dashboard:
   - Go to SQL Editor in your Supabase dashboard
   - Copy and execute the SQL from each migration file in order:
     1. `supabase/migrations/20260305000001_initial_schema.sql`
     2. `supabase/migrations/20260305000002_rls_policies.sql`

   Option B - Via Supabase CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

5. **Generate TypeScript types** (optional but recommended)
   ```bash
   npx supabase gen types typescript --project-id <your-project-id> > types/database.ts
   ```

6. **Seed the database** (for development)
   - Note: You'll need to create test auth users first via Supabase dashboard
   - Update the UUIDs in `supabase/seed.sql` with your actual user IDs
   - Run the seed SQL in the Supabase SQL Editor

7. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📁 Project Structure

```
chef-hub/
├── app/                      # Next.js App Router
│   ├── (public)/            # Public pages (no auth)
│   │   ├── page.tsx         # Homepage
│   │   ├── watch/           # Browse/discover
│   │   └── chef/[slug]/     # Chef profiles
│   ├── (auth)/              # Auth pages
│   │   ├── sign-in/
│   │   └── sign-up/
│   ├── (viewer)/            # Viewer dashboard (authed)
│   ├── (chef)/              # Chef studio (authed + chef role)
│   └── auth/callback/       # OAuth callback
├── components/
│   ├── ui/                  # Reusable UI primitives
│   ├── layout/              # Header, Footer, UserMenu
│   ├── chef/                # Chef/Video cards
│   ├── browse/              # Filter bar
│   └── auth/                # Auth forms
├── lib/
│   ├── supabase/            # Supabase clients
│   ├── auth/                # Auth utilities
│   ├── data/                # Data fetching
│   ├── utils/               # Utility functions
│   └── constants/           # Constants (cuisines, etc.)
├── types/
│   └── database.ts          # Generated Supabase types
└── supabase/
    ├── migrations/          # Database migrations
    └── seed.sql             # Seed data
```

## 🎨 Design System

### Colors

- **bg**: `#09090F` - Page background
- **deep**: `#111118` - Section backgrounds
- **panel**: `#16161F` - Cards, panels
- **raised**: `#1C1C28` - Elevated elements
- **slate**: `#242434` - Hover states
- **signal**: `#5B8FEF` - Primary CTA color
- **ice**: `#E8EFFF` - Primary text
- **mid**: `#72748A` - Secondary text
- **red**: `#FF3355` - Live indicators, errors
- **amber**: `#FF8C42` - Tips, warm accents
- **green**: `#3DDB84` - Success states

### Typography

- **Serif** (Cormorant Garamond): Display text, chef names, prices
- **Sans** (Syne): UI elements, buttons, body text
- **Mono** (DM Mono): Badges, metadata, timestamps

## 👥 User Roles

- **Viewer**: Browse content, subscribe, tip, book experiences
- **Chef**: Create content, stream, receive payments (requires `is_approved = true`)
- **Admin**: Platform management

## 🔐 Authentication

- Email/password authentication via Supabase Auth
- Role-based access control with RLS policies
- Protected routes with middleware
- Role-specific dashboards

## 🧪 Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript compiler check
```

## 📝 Database Schema

See `supabase/migrations/` for the complete schema. Key tables:

- `profiles` - User profiles (extends auth.users)
- `chefs` - Chef-specific data (slug, rates, verification)
- `videos` - VOD and live streams (tiers, pricing)
- `follows` - Chef-viewer relationships
- Plus tables for subscriptions, tips, bookings, popups, etc.

## 🚧 Upcoming Phases

- **Phase 2**: Mux video integration (live streaming, VOD player)
- **Phase 3**: Stripe Connect (monetization, subscriptions, tips)
- **Phase 4**: Bookings & events (in-home dinners, popups, cook-along kits)
- **Phase 5**: Trust & operations (background checks, reviews, admin dashboard)

## 📄 License

Private project - All rights reserved

## 🤝 Contributing

This is a private project. Phase 1 complete!

---

**Built with ❤️ and Claude Code**
