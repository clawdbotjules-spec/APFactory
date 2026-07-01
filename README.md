# 21 Edge

**Count cards. Play sharp. Own the edge.**

A premium blackjack card counting training platform: basic strategy drills,
Hi-Lo counting practice at casino speed, count-based deviations (Illustrious 18
+ Fab 4), interactive strategy charts, and a community-driven map of the best
US casinos for advantage play.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer
Motion · Supabase · Stripe · Mapbox GL JS**.

## Features

| Route | What it does |
| --- | --- |
| `/` | Landing page with animated card fan, particle hero, pricing |
| `/practice` | Basic strategy trainer — real shoe, instant grading, rule variations, session summaries |
| `/counting` | Hi-Lo counting drills — 1s / 0.5s / 0.25s flash speeds, true-count conversion mode |
| `/deviations` | Illustrious 18 + Fab 4 reference cards, mastery tracking, quiz mode |
| `/charts` | Rule-aware strategy charts generated live from the engine, hover tooltips, study mode |
| `/casinos` | Full-screen Mapbox map, 30+ seeded casinos, community reviews + ratings, add-casino submissions |
| `/dashboard` | Session stats, accuracy, streaks, recent activity |
| `/pricing` | $15/month plan with a 7-day Stripe trial |
| `/settings` | Profile, subscription management, account deletion |

The strategy engine (`lib/strategy-engine.ts`) is a deterministic function of
`(player hand, dealer upcard, rules)` — it handles S17/H17, DAS, late
surrender, pairs, soft totals and multi-deck adjustments. Charts and the
trainer both read from it, so they can never disagree.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in what you have — everything is optional
npm run dev
```

**Demo mode:** with no env vars set, the app runs fully client-side — all
trainers, charts, deviations and the casino directory work, with stats stored
in localStorage. Auth, payments and the live map light up as you add keys.

### Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/schema.sql` in the SQL editor (tables, RLS policies, and the
   signup trigger that starts the 7-day trial).
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `SUPABASE_SERVICE_ROLE_KEY`.
4. Enable Google OAuth in Authentication → Providers for one-click sign-in.

### Stripe

1. Create a recurring $15/month price and copy its ID into `STRIPE_PRICE_ID`.
2. Set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
3. Point a webhook at `/api/webhooks/stripe` with events
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`, and set `STRIPE_WEBHOOK_SECRET`.
4. Enable the Customer Portal in the Stripe dashboard.

Checkout is created with `trial_period_days: 7`; the middleware
(`middleware.ts`) gates all app routes on `trial not expired OR subscription
active` and redirects expired users to `/pricing`.

### Mapbox

Set `NEXT_PUBLIC_MAPBOX_TOKEN` (dark-v11 style is used). Without it, the
casino page falls back to a searchable directory grid.

## Scripts

```bash
npm run dev        # local dev server
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
```

## Disclaimer

Card counting is legal skill-based play, but casinos may refuse service.
21 Edge is a training tool — nothing here is financial advice. Play within
your means and your local laws.
