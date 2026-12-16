# harvest-route

# Harvest Route

A premium cereal marketplace for Kenyan customers, built as a Software Engineering group project (2025/2026).

---

## What it is

Harvest Route is a web-based marketplace where one business sells premium cereals imported from South Africa to customers in Kenya. Customers browse the catalogue, add products to a cart, check out, and pay by M-Pesa. The business owner uses an admin panel to manage products, process orders, and view sales reports.

**Live URL:** _(link added after Vercel deployment)_
**Stack:** Next.js 14 · TypeScript · Tailwind CSS · shadcn/ui · Supabase · M-Pesa Daraja · Vercel

---

## Local Development Setup

### Prerequisites

- Node.js 18 or later
- A Supabase project (free tier — [supabase.com](https://supabase.com))
- A Daraja sandbox account ([developer.safaricom.co.ke](https://developer.safaricom.co.ke))

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/harvest-route.git
cd harvest-route
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env.local
```

Open `.env.local` and set each variable — see the table below.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable                          | Where to find it                                                 | Required          |
| --------------------------------- | ---------------------------------------------------------------- | ----------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase dashboard → Project Settings → API                    | Yes               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API                    | Yes               |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase dashboard → Project Settings → API                    | Yes (server only) |
| `MPESA_CONSUMER_KEY`            | Daraja developer portal → app credentials                       | Yes               |
| `MPESA_CONSUMER_SECRET`         | Daraja developer portal → app credentials                       | Yes               |
| `MPESA_PASSKEY`                 | Daraja portal → Lipa Na M-Pesa Online passkey                   | Yes               |
| `MPESA_SHORTCODE`               | Daraja portal → business shortcode                              | Yes               |
| `MPESA_CALLBACK_URL`            | Your live Vercel URL + `/api/mpesa/callback`                   | Yes               |
| `NEXT_PUBLIC_APP_URL`           | Your live Vercel URL (e.g. `https://harvest-route.vercel.app`) | Yes               |

> ⚠️ Never commit `.env.local` to git. The `.gitignore` already excludes it.

---

## Deploying to Vercel

1. Push the repo to GitHub.
2. Import the repo in the [Vercel dashboard](https://vercel.com/new).
3. Add all environment variables from the table above in Vercel → Project → Settings → Environment Variables.
4. Deploy. Vercel auto-deploys on every push to `main`.

---

## Database Setup

The database schema lives in `supabase/migrations/`. To apply it to a new Supabase project:

1. Open the Supabase SQL editor for your project.
2. Run each `.sql` file in `supabase/migrations/` in order.
3. The seed file `supabase/seed.sql` loads sample categories, products, and a test admin user.

See [`STACK.md`](./STACK.md) for the full schema design rationale.

---

## Project Structure

```
harvest-route/
├── app/
│   ├── (auth)/          # Login, register, forgot-password, reset-password
│   ├── (store)/         # Storefront: home, catalog, product detail, cart, checkout, orders
│   ├── admin/           # Admin panel: dashboard, products, orders, reports, audit-log, users
│   └── api/mpesa/       # Daraja STK Push initiation and callback handler
├── components/
│   ├── ui/              # shadcn/ui components
│   └── shared/          # Shared UI: nav, footer, product card
├── lib/
│   ├── supabase/        # Server + browser Supabase clients, middleware
│   ├── mpesa.ts         # Daraja API helpers
│   ├── audit.ts         # logAdminAction() utility
│   └── validations/     # Zod schemas
├── types/               # Shared TypeScript types
├── hooks/               # Custom React hooks
└── middleware.ts        # Route protection
```

---

## Academic Deliverables

| Deliverable                | Status         | Notes                                                                                                   |
| -------------------------- | -------------- | ------------------------------------------------------------------------------------------------------- |
| D1 — Title & Requirements | ✅ Submitted   | `deliverable-1-submission.md`                                                                         |
| D2 — Diagrams & Mockups   | 🔄 In progress | Written: E-R, schema, flowchart, use case, class diagram, 11 UI mockups. Pending: visual export for PDF |
| D3 — Mid-semester marking | ⬜ Pending     | Live DB + connected frontend + admin panel                                                              |
| D4 — Final presentation   | ⬜ Pending     | Complete system, user manual, deployment                                                                |

---

## License

Academic project — not licensed for commercial use.
