# Sub-Task 1 — Manual Steps Checklist

These are the steps that require browser logins or external account creation. Do them in order — each one unblocks the next.

---

## Step 1 — GitHub Repository

**Time:** ~5 minutes

1. Go to [github.com/new](https://github.com/new)
2. Set:
   - **Repository name:** `harvest-route`
   - **Visibility:** Public (required for free Vercel integration)
   - **Add a README:** No (we already have one)
   - **.gitignore:** Node
   - **License:** None
3. Click **Create repository**
4. On your local machine, from the `Harvest_route` folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Deliverable 1 artifacts + project scaffold"
   git branch -M main
   git remote add origin https://github.com/<your-username>/harvest-route.git
   git push -u origin main
   ```
5. ✅ Done when the repo is visible at `github.com/<your-username>/harvest-route`

---

## Step 2 — Vercel Project

**Time:** ~5 minutes (after GitHub repo is up)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import Git Repository** → select the `harvest-route` repo
3. Framework preset: **Next.js** (auto-detected)
4. Environment variables: skip for now — add them in Step 4 (Supabase) and Step 5 (Daraja)
5. Click **Deploy**
6. Note the live URL (e.g. `https://harvest-route-xyz.vercel.app`) — record it here:

   **Live URL:** `_______________________________`
7. ✅ Done when the Vercel dashboard shows a green deployment (it will show a blank page until code is added — that is fine)

---

## Step 3 — Supabase Project

**Time:** ~10 minutes

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Set:

   - **Project name:** `harvest-route`
   - **Database password:** choose a strong password and save it somewhere safe (you will not need it directly but keep it)
   - **Region:** choose nearest (e.g. Africa — Cape Town if available, otherwise EU West)
3. Wait ~2 minutes for provisioning
4. Go to **Project Settings → API**
5. Note these three values (you will need them for `.env.local` and Vercel):

   | Key               | Value                                                                 |
   | ----------------- | --------------------------------------------------------------------- |
   | Project URL       | `_______________________________`                                   |
   | Anon / public key | `_______________________________`                                   |
   | Service role key  | `_______________________________` (keep this secret — server only) |
6. ✅ Done when you have all three values noted

---

## Step 4 — Wire Supabase into Vercel

**Time:** ~5 minutes

1. In Vercel, open your project → **Settings → Environment Variables**
2. Add:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL from Step 3
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the anon key from Step 3
   - `SUPABASE_SERVICE_ROLE_KEY` = the service role key from Step 3
   - `NEXT_PUBLIC_APP_URL` = your Vercel live URL from Step 2
3. Also add these to your local `.env.local` file (created by copying `.env.example`)
4. ✅ Done when the variables appear in Vercel's environment variable list

---

## Step 5 — Daraja Sandbox Account

**Time:** ~15 minutes to register; credentials may take up to 24 hours to activate

1. Go to [developer.safaricom.co.ke](https://developer.safaricom.co.ke)
2. Click **Sign Up** — register with your email address
3. Verify your email
4. Log in → go to **My Apps → Create New App**
5. Set:

   - **App name:** `Harvest Route Dev`
   - **API products to subscribe to:** check **Lipa Na M-Pesa Sandbox**
6. Submit. Note:

   | Key             | Value                                                                                               |
   | --------------- | --------------------------------------------------------------------------------------------------- |
   | Consumer Key    | `vjU2UABAKtl7wZml6bUfAQs1248VvzDtWfRrewd9QhVu3pru____________________________`                    |
   | Consumer Secret | `______FeGqcc71XoUGrZhrKj9liAm5QJDrdTfhI2eIsbofd1GoREAiUyfLcn9m058Goc3a_________________________` |
7. Go to **APIs → Lipa Na M-Pesa Online** → note the **Passkey** and **Business Shortcode** for the sandbox:

   | Key                | Value                                                               |
   | ------------------ | ------------------------------------------------------------------- |
   | Business Shortcode | `174379` (standard sandbox value)                                 |
   | Passkey            | `bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c91` |
8. Add to Vercel environment variables and `.env.local`:

   - `MPESA_CONSUMER_KEY`
   - `MPESA_CONSUMER_SECRET`
   - `MPESA_PASSKEY`
   - `MPESA_SHORTCODE`
   - `MPESA_CALLBACK_URL` = `<your Vercel URL>/api/mpesa/callback`
9. ✅ Done when you can see the app in the Daraja dashboard with Lipa Na M-Pesa subscribed

---

## Step 6 — Confirm Everything is Connected

Run through this checklist once Steps 1–5 are done:

- [X] GitHub repo is live and has the latest code
- [X] Vercel shows a green deployment with the live URL working
- [X] Supabase project is created and all three API keys are noted
- [X] All Supabase environment variables are set in Vercel AND in `.env.local`
- [X] Daraja sandbox account is registered (even if not yet active)
- [X] Daraja credentials added to Vercel AND `.env.local` (or placeholder values if not yet active)
- [X] `deliverable-1-submission.md` is ready to hand to the lecturer
- [X] Lecturer has been asked: "Is a printable HTML page with logo, date, and filters acceptable for reports?"

---

## Lecturer Question to Ask This Week

> "For the sales report requirement — is a generated printable HTML page with the company logo, date range filter, and revenue figures acceptable, or is a tool like Crystal Reports or Jasper Reports specifically required?"

The answer determines whether the current plan (Next.js server-rendered printable page) is confirmed or needs adjustment. Based on the conversation already had, the HTML approach is acceptable — but get it confirmed in writing (email or after class) so there is no ambiguity at final marking.
