# Stack — Harvest Route

This document records every technology choice made for Harvest Route, along with the rationale for each decision. It exists so any team member (or future maintainer) can understand why the stack is the way it is without having to reverse-engineer it from the code.

---

## Core Stack

| Layer             | Technology            | Version | Rationale                                                                                                                                                                                                                                  |
| ----------------- | --------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Frontend + API    | Next.js (App Router)  | 14      | Single repo, single deploy. App Router gives React Server Components for fast SSR on mobile without a separate API server. One pipeline is realistic for a solo developer over four weeks.                                                 |
| Language          | TypeScript            | 5.x     | Catches type errors at compile time, not in production. Especially important across the Supabase client, API routes, and server actions — all sharing the same type definitions.                                                          |
| Styling           | Tailwind CSS          | 3.x     | Utility-first, fast to write, no context-switching to a stylesheet. Mobile-first by default.                                                                                                                                               |
| Component library | shadcn/ui             | latest  | Accessible, unstyled-by-default components built on Radix UI. Copy-paste into the project — no package lock-in. The admin panel and forms use these.                                                                                      |
| Database          | Supabase (PostgreSQL) | —      | Managed PostgreSQL with Row Level Security (RLS) built in. Free tier covers the entire project. Built-in Auth, Storage, and a good dashboard that the team can use without a local Postgres install.                                       |
| Auth              | Supabase Auth         | —      | Email + password, session management, email OTP for password reset, and TOTP MFA for admin accounts — all available without a separate service. Passwords are hashed (bcrypt) by Supabase; we never touch plaintext passwords.            |
| File storage      | Supabase Storage      | —      | Product images live in a Supabase Storage bucket (`product-images`). Public read, authenticated write. No separate CDN or S3 bucket to manage.                                                                                           |
| Form validation   | Zod                   | 3.x     | Single schema per form, reused on both client (React Hook Form) and server (server action). One schema = one source of truth for validation rules and error messages.                                                                      |
| Payments          | M-Pesa Daraja API     | v1      | The required payment method for Kenyan customers. STK Push (Lipa Na M-Pesa Online) is the customer-facing flow. All payment confirmation is done server-side via the Daraja callback — the client never decides whether an order is paid. |
| Hosting           | Vercel                | —      | Zero-config Next.js deployment. Free tier. Live URL from the first push. Automatic preview deployments on every PR. Environment variables managed via the Vercel dashboard.                                                                |

---

## Why Not the Alternatives

### Why not React + Express + PostgreSQL (self-managed)?

The course guidelines treat "prepared statements to prevent SQL injection" as a grading criterion. Supabase's JavaScript client uses parameterized queries by default — there is no way to accidentally concatenate raw SQL. With a raw pg/Express setup, every query would need a manual review. Supabase eliminates that class of mistake while also providing Auth and Storage, saving roughly one week of setup.

Supabase also means no local PostgreSQL install is needed — any team member can connect to the shared cloud DB immediately.

### Why not MySQL / Firebase / MongoDB?

The project requires a fully normalized relational schema (E-R diagram → schema → live DB is one of the graded criteria). PostgreSQL with foreign keys and constraints is the straightforward path. Firebase / MongoDB are document stores that would work against the normalization requirement.

### Why not a separate backend (Rails, Django, etc.)?

Two repos, two deploys, two environments to keep in sync — too much overhead for a four-week solo project. Next.js API routes and server actions cover every backend need here: payment initiation, Daraja callback handling, order creation, admin actions, audit logging.

### Why not Jasper Reports / Crystal Reports?

The lecturer confirmed (per the question asked in Week 1) that a printable HTML page with the company logo, a date range filter, and revenue figures is acceptable as the sales report. Next.js renders this server-side; the admin opens it, sets the date range, and prints from the browser with `Ctrl+P`. No additional reporting tool to install or license.

---

## Key Environment Variables

These variables must be set in `.env.local` (local) and in the Vercel dashboard (production). **Never commit values to git.**

| Variable                          | Description                                                              |
| --------------------------------- | ------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL (safe to expose — read-only by itself)             |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key (safe to expose — RLS enforces access)         |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase service role key — **server only, never in client code** |
| `MPESA_CONSUMER_KEY`            | Daraja app consumer key                                                  |
| `MPESA_CONSUMER_SECRET`         | Daraja app consumer secret                                               |
| `MPESA_PASSKEY`                 | Daraja Lipa Na M-Pesa passkey                                            |
| `MPESA_SHORTCODE`               | Daraja business shortcode                                                |
| `MPESA_CALLBACK_URL`            | Public URL the Daraja API will POST the payment result to                |
| `NEXT_PUBLIC_APP_URL`           | The live Vercel URL (used to construct callback URLs)                    |

---

## Project Structure (planned)

```
harvest-route/
├── app/
│   ├── (auth)/          # Login, register, forgot-password, reset-password
│   ├── (store)/         # Customer storefront: home, catalog, product, cart, checkout, orders
│   ├── admin/           # Admin panel: dashboard, products, orders, reports, audit-log, users
│   └── api/
│       └── mpesa/       # /initiate and /callback routes for Daraja
├── components/
│   ├── ui/              # shadcn/ui components (auto-generated)
│   └── shared/          # Nav, footer, product card, etc.
├── lib/
│   ├── supabase/        # Server client, browser client, middleware
│   ├── mpesa.ts         # Daraja API helper functions
│   ├── audit.ts         # logAdminAction() utility
│   └── validations/     # Zod schemas (one file per form/entity)
├── types/               # Shared TypeScript types (Database, Order, Product, etc.)
├── hooks/               # Custom React hooks (useCart, useUser, etc.)
└── middleware.ts        # Route protection: auth checks, admin role checks
```

---

## Grading Alignment

| Criterion (from Guidelines)                      | How this stack addresses it                                                |
| ------------------------------------------------ | -------------------------------------------------------------------------- |
| Fully normalized database, correct relationships | PostgreSQL with FK constraints; schema designed from E-R diagram           |
| ADD / DELETE / UPDATE / BROWSE                   | Products, orders, users — full CRUD via server actions                    |
| Main transaction must be working                 | M-Pesa STK Push → Daraja callback → server verification → order update  |
| Levels of access / login / logout / registration | Supabase Auth + role column + Next.js middleware                           |
| Reports with logo, date, company name, filtering | Next.js server-rendered printable page with CSS `@media print`           |
| Frameworks, libraries, APIs                      | Next.js, Tailwind, shadcn/ui, Zod, M-Pesa Daraja API                       |
| Form validation and error handling               | Zod schemas on every form, server-side re-validation on every action       |
| Security: hashing, prepared statements, 2FA      | Supabase Auth (bcrypt), Supabase client (parameterized), Supabase TOTP     |
| Audit log                                        | `audit_logs` table + `logAdminAction()` called on every admin mutation |
| Live deployment                                  | Vercel — live URL from Day 1 of Week 2                                    |
| User manual                                      | Written in Week 5, covers customer and admin flows with screenshots        |

---

*Last updated: Week 1 — stack confirmed and locked*

This will hold the tech stack that will be used for this project
