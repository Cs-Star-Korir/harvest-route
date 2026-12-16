 s

# Harvest Route — 5-Week Solo Delivery Plan

## Top-Level Overview

**Goal:** Deliver a working, live, graded Harvest Route MVP — a premium cereal web marketplace — as a solo developer over 5 weeks, meeting all four academic deliverables and producing a product compelling enough to demonstrate to a real business owner (the proprietor/father).

**Scope:** One end-to-end transaction: Browse → Search → Cart → Checkout → M-Pesa payment → Order confirmation → Admin manages products and order status → Audit log + one sales report.

**Approach:** Phased delivery aligned to the four academic deliverables. Each phase is independently completable and reviewable. Should-have features are only attempted after all Must-haves pass. The admin panel is treated as a first-class deliverable alongside the storefront — not an afterthought.

**Recommended Stack (speed + quality balance for solo, 5 weeks):**

- **Frontend + API:** Next.js 14 (App Router) + TypeScript — one repo, one deploy, SSR for performance on mobile
- **Database + Auth + Storage:** Supabase (PostgreSQL + Row Level Security + Auth + Storage for product images) — free tier, managed, built-in role support
- **Styling:** Tailwind CSS + shadcn/ui — fast, accessible, visually premium without writing CSS from scratch
- **Payments:** M-Pesa Daraja API (sandbox first, live at deployment)
- **Hosting:** Vercel (free tier, zero-config Next.js deployment, live URL from day 1)
- **Reports:** Next.js route that renders a printable HTML page with logo, date, and filters (acceptable per guidelines as printable page; confirm with lecturer in Week 1)

**What makes it stand out to a real buyer (the proprietor):**

1. The admin panel is so simple a non-technical person can add a product in under 2 minutes
2. Every order is M-Pesa verified server-side — no fake "paid" orders
3. The audit log shows every admin action — gives the proprietor control and visibility
4. It is live on a real URL from Week 1, not localhost
5. It is mobile-first — Kenyan shoppers are on phones

**Grading alignment:**

- DB: fully normalized, all entities, correct relationships (Deliverable 2 schema → Deliverable 3 live DB)
- CRUD: products, orders, users — all present
- Main transaction: M-Pesa payment flow is the centerpiece demo
- Access levels: Customer, Admin, Super Admin
- Reports: printable sales report with logo, date, filters
- Audit log: every admin action logged
- Security: hashed passwords (Supabase Auth), RLS, prepared statements (Supabase client), 2FA (Supabase TOTP — near-free)
- Frameworks/APIs: Next.js, Tailwind, M-Pesa Daraja
- Form validation: Zod on every form
- User manual: written in Week 5
- Live deployment: Vercel from Week 1

---

## Sub-Task 1 — Deliverable 1: Submit Project Title and Requirements

**Status:** [x] complete — all checklist items ticked; Deliverable 1 submitted

**Intent:** Meet the first academic checkpoint and lock in the scope before building anything. This also forces the stack decision and Daraja sandbox registration to happen on Day 1, not Day 14.

**Expected Outcomes:**

- Deliverable 1 document submitted to lecturer
- Daraja sandbox account creation initiated
- GitHub repository created with README and project structure
- Vercel project linked to repo (live URL exists even before code)
- Stack confirmed: Next.js + Supabase + Tailwind + M-Pesa Daraja + Vercel

**Todo List:**

1. Create GitHub repo: `harvest-route` — initialize with README and `.gitignore` (Node)
2. Link repo to Vercel — get live URL immediately
3. Create Supabase project — note project URL and anon/service keys
4. Register for M-Pesa Daraja sandbox at developer.safaricom.co.ke — initiate account (can take days)
5. Write and submit Deliverable 1 document containing:
   - Project title: **Harvest Route**
   - Brief description (see overview above)
   - Solo assignment note (explain team situation to lecturer)
   - 5 Functional Requirements: FR1 (accounts/roles), FR2 (browse/search), FR3 (cart/checkout), FR4 (M-Pesa payment), FR5 (admin management)
   - 3 Non-Functional Requirements: NFR1 (security), NFR2 (usability), NFR3 (mobile performance)
6. Ask lecturer: is a printable HTML page with logo, date, and filters acceptable for reports, or is Crystal/Jasper required?
7. Add `STACK.md` to repo documenting the chosen stack and rationale

**Relevant Context:**

- Requirements doc: `harvest-route-requirements-analysis.pdf` — FR1–FR14, NFR table
- Trimmed requirements: `Harvest Route MVP Requirements (Trimmed).pdf` — Section 4 (requirements table), Section 9 (decisions needed)
- Guidelines: `S-W_Eng_Project-Guidelines 2026.pdf` — Deliverable 1 requirements

---

## Sub-Task 2 — Deliverable 2: All Diagrams, Schema, and Mockups

**Status:** [-] in progress — all diagrams, schema, flowchart, use case, class diagram, and UI mockups written; submission document ready; final step is to recreate ASCII mockups visually (Balsamiq/Figma) and export Mermaid diagrams as images for PDF

**Intent:** Produce every diagram required by the guidelines before writing any application code. These artifacts serve dual purpose: they satisfy the academic deliverable and they are the design spec that will guide the build in Weeks 2–4. Doing this before code prevents design drift.

**Expected Outcomes:**

- E-R diagram showing all 7 tables and their relationships
- Database schema document (table names, all attributes, data types, primary/foreign keys, constraints)
- Flowchart of the main transaction (9-step M-Pesa order flow)
- Use case diagram (Customer, Admin, Super Admin actors)
- Class diagram (domain model: Product, Order, OrderItem, User, Category, AuditLog, Report)
- UI mockups for: Home/catalog, Product page, Cart, Checkout, M-Pesa payment screen, Customer order history, Admin dashboard, Admin product management, Admin order management, Audit log view, Sales report page
- Deliverable 2 package submitted to lecturer

**Todo List:**

1. Draw E-R diagram — 7 tables: `users`, `categories`, `products`, `orders`, `order_items`, `audit_logs`, `addresses`. Capture PKs, FKs, cardinalities.
2. Write database schema document from E-R — include data types and constraints for every column
3. Draw main transaction flowchart: Customer logs in → searches → adds to cart → checks out → initiates M-Pesa → server calls Daraja STK Push → Daraja callback → server verifies → order status updated → confirmation shown
4. Draw use case diagram: 3 actors (Customer, Admin, Super Admin), all use cases per actor
5. Draw class diagram: 7 domain classes matching the 7 DB tables, key methods (e.g. `Order.markPaid()`, `Product.updateStock()`)
6. Create UI mockups using Balsamiq or Wireframesketcher for all screens listed above — mobile-first layout
7. Compile all artifacts into Deliverable 2 submission package

**Relevant Context:**

- Requirements doc §3: DFD hierarchy and data flows — use as input for flowchart and use case diagram
- Trimmed requirements §3: team/task table — maps to domain objects
- Trimmed requirements §2: "Core data: 7 tables, 6 links" — confirms E-R scope
- Guidelines Deliverable 2: exact list of required diagrams

---

## Sub-Task 3 — Foundation: Project Scaffold and Database

**Status:** [ ] pending

**Intent:** Lay the technical foundation that all other sub-tasks depend on. Get the Next.js app running on Vercel with Supabase connected, RLS policies in place, and seed data loaded — so every subsequent sub-task starts from a working baseline, not a blank file.

**Expected Outcomes:**

- Next.js 14 app with TypeScript, Tailwind, shadcn/ui initialized and deploying to Vercel
- Supabase database created with all 7 tables, matching the schema from Sub-Task 2
- Row Level Security policies active on all customer/order tables
- Supabase Auth configured with `customer` and `admin` roles (via `users.role` column + RLS)
- Seed data: 2–3 product categories, 5–8 sample products with images, 1 admin user, 1 customer user
- Environment variables wired up in both local `.env.local` and Vercel dashboard
- Folder structure established: `/app`, `/components`, `/lib`, `/types`, `/hooks`

**Todo List:**

1. Run `npx create-next-app@latest harvest-route --typescript --tailwind --app` — initialize project
2. Install dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `shadcn/ui` init
3. Create Supabase tables in SQL editor — exact schema from Sub-Task 2 artifact:
   - `users` (extends Supabase auth.users), `categories`, `products`, `orders`, `order_items`, `audit_logs`, `addresses`
4. Write and apply RLS policies: customers see only their own orders/addresses; admins bypass RLS via service role
5. Configure Supabase Auth: email+password, set up `handle_new_user()` trigger to insert into `users` table with default role `customer`
6. Set up Supabase Storage bucket `product-images` with public read, authenticated write
7. Add environment variables to `.env.local` and Vercel
8. Create `/lib/supabase/` — server client, browser client, middleware for session refresh
9. Seed database with sample data
10. Confirm Vercel deploy is green with DB connected

**Relevant Context:**

- Trimmed requirements §2: architecture description — "customers and owner use same web app and same database"
- Requirements doc §1.5: non-functional requirements — RLS, RBAC, encrypted secrets
- Requirements doc §2.1: stack assessment — Next.js + Supabase confirmed feasible

---

## Sub-Task 4 — Deliverable 3 Part A: Auth and Roles

**Status:** [ ] pending

**Intent:** Implement the full authentication and access-control layer. This is the first vertical slice of the application — once auth works, every subsequent feature can be built behind proper role gates. This must be done before storefront or admin panel work.

**Expected Outcomes:**

- Customer can register, log in, log out, and reset password (by email)
- Admin can log in — reaches admin panel; customer cannot access `/admin/*` routes by typing URL
- Supabase TOTP 2FA enabled for admin accounts (near-free via Supabase Auth MFA — counts as 2FA requirement)
- Middleware protects all `/admin/*` routes server-side
- Auth UI is mobile-friendly and shows clear error messages

**Todo List:**

1. Build `/app/(auth)/register` — registration form with Zod validation (email, password, name, phone)
2. Build `/app/(auth)/login` — login form, Supabase `signInWithPassword`
3. Build `/app/(auth)/forgot-password` and `/app/(auth)/reset-password` — email OTP flow via Supabase
4. Write Next.js middleware (`middleware.ts`) — redirect unauthenticated users from protected routes; redirect non-admins from `/admin/*`
5. Enable Supabase MFA (TOTP) for admin accounts — wire up enrollment and verification screens
6. Test: customer logs in, attempts `/admin` → redirected. Admin logs in → reaches dashboard.
7. Add auth state to a shared layout so nav reflects login status

**Relevant Context:**

- Trimmed requirements §4 FR1: accounts and access levels — "Customer cannot open admin panel; admin can"
- Trimmed requirements §5 Must-Have: "Register, login, logout, roles (customer, admin)" and "Forgot-password by email" (Should-Have — do it now while auth is open)
- Guidelines Deliverable 4: "Levels of Access/User profiles: Admins/users/super admins, Login, logout, user registration, forgot password"

---

## Sub-Task 5 — Deliverable 3 Part B: Customer Storefront

**Status:** [ ] pending

**Intent:** Build the customer-facing side of the product — the browseable, searchable catalog, cart, and checkout flow. This is what the proprietor's customers will use daily and what makes the product visually stand out.

**Expected Outcomes:**

- Home page: featured products, categories grid — loads in ~3 seconds on mobile
- Catalog page: browse by category, keyword search (name/tag) — "oat" search returns only matching products
- Product detail page: image, price, stock status, add-to-cart button
- Cart: add/remove items, change quantities, running total
- Checkout: delivery address form, order summary, place order button → order saved as Pending in DB, stock decremented
- Customer order history: list of own past orders with status

**Todo List:**

1. Build `/app/(store)/page.tsx` — home page: hero, featured products, category tiles
2. Build `/app/(store)/catalog/page.tsx` — product grid with category filter sidebar and search input
3. Implement server-side search: Supabase `ilike` query on `products.name` and `products.tags`
4. Build `/app/(store)/products/[slug]/page.tsx` — product detail page with image from Supabase Storage
5. Build cart — use `localStorage` + React context for client-side cart state (no DB table needed for MVP)
6. Build `/app/(store)/checkout/page.tsx` — address form (Zod), order summary, confirm button
7. Write `createOrder` server action: verify stock → insert `orders` row (status=`pending`) → insert `order_items` rows → decrement `products.stock_count`
8. Build `/app/(store)/orders/page.tsx` — customer order history (RLS ensures only own orders visible)
9. Mobile-first responsive design — test on 375px viewport

**Relevant Context:**

- Requirements doc §1.4: FR1–FR7 (customer-facing functional requirements)
- Trimmed requirements §4 FR2, FR3: "Searching 'oat' shows only matching products"; "Order with items and total is saved; stock goes down"
- Requirements doc §3.3: Level 1 DFD P1 (Browse & Search) and P2 (Manage Cart) — P1 is read-heavy; use Supabase RLS read path

---

## Sub-Task 6 — Deliverable 3 Part C: M-Pesa Payment Integration

**Status:** [ ] pending

**Intent:** Implement the main transaction — the centerpiece of the entire project and the most graded feature. M-Pesa STK Push with server-side callback verification is what separates this from a toy project. This is also what will impress the proprietor most directly.

**Expected Outcomes:**

- Customer on order confirmation page can initiate M-Pesa STK Push payment
- Daraja sandbox sends a payment prompt to the customer's phone (test number)
- Server receives Daraja callback, verifies it, and only then marks order as `paid`
- If payment fails or times out, order stays `pending` — no false "paid" status
- Payment status visible on customer's order history page

**Todo List:**

1. Confirm Daraja sandbox credentials are active (started in Sub-Task 1)
2. Create `/app/api/mpesa/initiate/route.ts` — Next.js API route: receive `{orderId, phone, amount}`, call Daraja STK Push endpoint, return `CheckoutRequestID`
3. Create `/app/api/mpesa/callback/route.ts` — Daraja callback handler: validate request, check `ResultCode === 0`, update `orders.status` to `paid` only on success, log failure otherwise
4. Store `CheckoutRequestID` on the order row so callback can match to correct order
5. Build payment UI on checkout — "Pay with M-Pesa" button, phone number input, pending/success/failed states with polling or real-time Supabase subscription
6. Test full flow in sandbox: initiate → simulate callback → order becomes Paid → failed payment leaves Pending
7. Add Daraja credentials to environment variables (never in code)

**Relevant Context:**

- Trimmed requirements §4 FR4: "Sandbox payment changes status to Paid; failed payment leaves it Pending"
- Requirements doc §3.2: Level 1 DFD Handle Payment — P1 Initiate, P2 Verify, P3 Update — FR13 fraud prevention: P3 only updates when verification OK
- Trimmed requirements §2: "Order saved first as Pending; becomes Paid only after server confirms payment with M-Pesa"
- Guidelines Deliverable 4: "Main transaction MUST be working"

---

## Sub-Task 7 — Admin Panel

**Status:** [ ] pending

**Intent:** Build the admin panel — the proprietor's daily tool. This must be so simple that a non-technical person can add a product in under 2 minutes. It must also satisfy the grader: CRUD on products/orders, audit log, access level enforcement, and a sales report.

**Expected Outcomes:**

- Admin dashboard: order count, revenue total, low-stock alert list
- Product management: add/edit/delete products with image upload — admin can do this without developer
- Order management: view all orders, update status (Pending → Dispatched → Delivered)
- Audit log: every admin action recorded — "Admin changed price of X from Y to Z at [timestamp]"
- Sales report: printable page with company logo, date range filter, top products by revenue — opens as printable layout
- Super admin screen: create and disable admin accounts, view full audit log
- All admin actions protected by role check on server

**Todo List:**

1. Scaffold `/app/admin/` layout with sidebar nav: Dashboard, Products, Orders, Reports, Audit Log, Users (super admin)
2. Build `/app/admin/products/page.tsx` — product table with Add/Edit/Delete buttons
3. Build product form (`/app/admin/products/new` and `/app/admin/products/[id]/edit`) — Zod-validated form with Supabase Storage image upload
4. Write `logAdminAction(adminId, action, details)` utility — inserts row into `audit_logs` table
5. Call `logAdminAction` on every product add/edit/delete and every order status update
6. Build `/app/admin/orders/page.tsx` — orders table with status filter and inline status update dropdown
7. Build `/app/admin/audit-log/page.tsx` — paginated audit log table with actor and timestamp
8. Build `/app/admin/reports/page.tsx` — sales report: date range inputs, table of orders with totals, top products, company logo in header — CSS `@media print` stylesheet for clean printing
9. Build `/app/admin/users/page.tsx` (super admin only) — list admins, create admin account, disable account
10. Test: admin adds product in under 2 minutes from blank screen; customer cannot reach `/admin` by URL

**Relevant Context:**

- Requirements doc §1.4: FR8–FR14 (admin-facing functional requirements)
- Trimmed requirements §4 FR5: "Admin changes price, customer sees new price, audit log row exists"
- Trimmed requirements §6: Access levels table — Customer, Admin, Super Admin
- NFR2: "Person who never saw panel adds product in under 2 minutes"
- Guidelines Deliverable 4: "Reports: layout/structure, date, company name & logo, report filtering/sorting"

---

## Sub-Task 8 — Deliverable 4: Security Hardening, Validation, and Deployment

**Status:** [ ] pending

**Intent:** Harden the application for the final submission. Every graded security requirement must be demonstrably met. Form validation must be complete on every form. The live deployment must be stable enough for a real demo.

**Expected Outcomes:**

- All forms have Zod client-side and server-side validation with clear error messages
- Supabase Auth handles password hashing (bcrypt under the hood) — no plain-text passwords in DB
- All DB queries use Supabase client (parameterized) — no raw SQL string concatenation
- RLS verified: customer cannot read another customer's orders by any means
- Secret keys verified out of source code — only in environment variables
- 2FA (TOTP) fully enrolled and working for admin accounts
- Vercel deployment is production-stable, custom domain optional

**Todo List:**

1. Audit every form — add Zod schema and display field-level error messages
2. Verify Supabase RLS policies cover every table — run manual test as customer trying to access another user's data
3. Review all API routes and server actions — confirm no raw SQL, no unsanitized inputs
4. Confirm all `.env` variables are in Vercel dashboard and NOT in `git log`
5. Add `Content-Security-Policy` header and `HTTPS` enforcement in `next.config.js`
6. Complete 2FA enrollment test for admin user
7. Run Lighthouse mobile audit on home, catalog, and checkout pages — target score above 70 on performance
8. Fix any critical bugs found during security review
9. Tag `v1.0.0` release on GitHub

**Relevant Context:**

- Guidelines Deliverable 4: "Security: password hashing, encryption, prepared statements, 2FA"
- Trimmed requirements §4 NFR1: "Passwords in database unreadable; customer cannot reach admin pages by typing address"
- Requirements doc §1.5: NFR security column — RLS, encrypted secrets, RBAC, 2FA on admin

---

## Sub-Task 9 — Deliverable 4: User Manual, Documentation, and Demo Rehearsal

**Status:** [ ] pending

**Intent:** Produce the user manual and supporting documentation required for full marks. Rehearse the 5-minute demo path until it can be executed without hesitation. The demo is the proprietor pitch and the graded presentation in one.

**Expected Outcomes:**

- User manual (PDF or printable web page): covers customer registration through order, and admin product/order management — written for a non-technical reader
- README updated: setup instructions, environment variable list, deployment notes
- 5-minute demo rehearsed and timed
- All deliverable documents organized and ready for submission

**Todo List:**

1. Write user manual — two sections:
   - **Customer guide:** Register → Browse → Search → Add to cart → Checkout → M-Pesa payment → View order status
   - **Admin guide:** Log in → Add product (with image) → Update order status → View audit log → Print sales report → Create admin account
2. Include screenshots of every screen in user manual
3. Update README: architecture overview, env variable names (not values), local setup steps, Vercel deploy instructions
4. Rehearse demo path from Trimmed Requirements §8 (7 steps, 5 minutes):
   - Register as customer → search cereal → add to cart → M-Pesa pay → order becomes Paid → admin marks Dispatched → edit price → show audit log → open report
5. Record one run-through as backup in case live demo has connectivity issues
6. Compile final submission package: all deliverable docs, repo link, live URL

**Relevant Context:**

- Trimmed requirements §8: exact 7-step demo path
- Guidelines Deliverable 4: "User manual and documentation", "Live system hosted on web server", "Good presentation skills, understanding of problem"

---

## Weekly Timeline

| Week             | Sub-Tasks                                                                                      | Academic Deliverable                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Week 1** | Sub-Task 1 (D1 submission) + Sub-Task 2 (all diagrams)                                         | **Deliverable 1** (submit ASAP) + **Deliverable 2** (end of week)       |
| **Week 2** | Sub-Task 3 (scaffold + DB) + Sub-Task 4 (auth + roles) + Sub-Task 5 (storefront browse/search) | Toward **Deliverable 3**                                                      |
| **Week 3** | Sub-Task 5 continued (cart + checkout) + Sub-Task 6 (M-Pesa)                                   | **Deliverable 3** (mid-semester — show live DB + connected frontend + admin) |
| **Week 4** | Sub-Task 7 (admin panel — full)                                                               | Toward **Deliverable 4**                                                      |
| **Week 5** | Sub-Task 8 (security + hardening) + Sub-Task 9 (user manual + demo)                            | **Deliverable 4** (final)                                                     |

**Cut Rule (from Trimmed Requirements §7):** If by end of Week 2, auth AND basic storefront are NOT both connected to the live database, immediately drop all Should-Have features and protect only the Must-Haves.

**Must-Haves (protect at all costs):**

- Register / login / logout / roles
- Catalog browse + keyword search
- Cart + checkout + order saved
- M-Pesa sandbox payment with server-side confirmation
- Admin product CRUD + stock management
- Audit log
- One printable sales report
- Form validation + error messages
- Live deployment
- User manual

**Should-Haves (only if Week 2 cut rule not triggered):**

- Forgot-password email
- Customer order history
- Low-stock list in admin
- Product images
- Super admin account management
- 2FA for admin (attempt via Supabase TOTP — near-free)

---

## What Makes This Stand Out to the Proprietor

1. **It is live** — a real URL he can open on his phone from Day 1 of Week 2
2. **M-Pesa is real** — not a mock payment button; actual Daraja STK Push to a phone
3. **He is in control** — the admin panel is built for someone with no technical background; he can add a product, update stock, and see his sales without calling anyone
4. **His money is safe** — every payment is verified server-side before marking an order paid; no one can claim they paid without actually paying
5. **He has a paper trail** — the audit log and sales report give him business visibility
6. **It looks premium** — Tailwind + shadcn/ui gives it a clean, professional aesthetic that matches the "premium cereal" brand identity, not a generic template
7. **It is his** — the domain, the branding, the product data — all his from launch day
