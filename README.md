# Corporate AI Submissions Portal

A grant-submission and review portal: applicants submit AI research proposals, admins/reviewers
triage and approve/reject them, with a full audit trail of every status change.

**Stack**
- Frontend: React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion
- Backend: Supabase (Postgres database, Auth, Row Level Security — no separate server needed)
- Hosting: Netlify (static build)

---

## 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**. Pick any name/region and set a
   database password (save it somewhere safe).
2. Once the project is ready, open **SQL Editor** → **New query**, paste the entire contents of
   [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. This creates:
   - `profiles` (one row per user — name, email, role, organization), auto-populated on sign-up
   - `grants` (the proposals)
   - `review_logs` (audit trail of every status change)
   - Row Level Security policies so applicants only see their own proposals and admins see everything
3. Go to **Authentication → Providers** and confirm **Email** is enabled (it is by default).
   - For quick local testing, you can turn off "Confirm email" under **Authentication → Settings**
     so new accounts can sign in immediately. For a production/public deployment, leave email
     confirmation **on**.
4. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key

## 2. Configure the app locally

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```
VITE_SUPABASE_URL="https://YOUR-PROJECT-REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR-ANON-PUBLIC-KEY"
```

Run it:

```bash
npm run dev
```

Open the printed local URL. Click **Get started** → **Create account** to register the first
user. Pick **Reviewer / Admin** for at least one account so you have someone to review proposals,
and **Applicant** for another to submit them (two different email addresses, since one email = one
account).

## 3. Deploy to Netlify

**Option A — Netlify UI (recommended)**
1. Push this project to a GitHub/GitLab/Bitbucket repo.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Build settings are already defined in `netlify.toml` (`npm run build`, publish `dist`) — Netlify
   will detect them automatically.
4. Under **Site configuration → Environment variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. Netlify will rebuild automatically on every push.

**Option B — Netlify CLI**
```bash
npm install -g netlify-cli
netlify init
netlify env:set VITE_SUPABASE_URL "https://YOUR-PROJECT-REF.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "YOUR-ANON-PUBLIC-KEY"
netlify deploy --prod
```

That's it — no separate backend to host. Supabase *is* the backend (database + auth + API), and
Netlify just serves the static build. The `netlify.toml` redirect rule keeps client-side routing
working on refresh/deep links.

## 4. How the data model works

| Table | Purpose |
|---|---|
| `profiles` | Mirrors `auth.users`, created automatically by a database trigger on sign-up. Stores `name`, `role` (`applicant`/`admin`), `organization`. |
| `grants` | One row per proposal. `applicant_id` links to `profiles`. RLS: applicants see/edit only their own rows; admins see/edit all. |
| `review_logs` | One row per status transition, with the reviewer's name, the old/new status, and their comment. Powers the review-history timeline on each proposal's detail page. |

Everything reads/writes through `src/lib/api.ts`, which wraps the Supabase client
(`src/lib/supabaseClient.ts`) and converts between the DB's `snake_case` columns and the app's
`camelCase` TypeScript types (`src/types.ts`).

## 5. Project structure

```
src/
  App.tsx                 - top-level state machine (auth session, view routing)
  types.ts                - shared TypeScript types
  mockData.ts             - static category list used by the proposal form
  lib/
    supabaseClient.ts      - Supabase client singleton
    api.ts                 - all reads/writes (auth, grants, review logs)
    statusStyles.ts         - shared status badge colors/formatters
  components/
    LandingPage.tsx
    AuthPage.tsx           - sign in / sign up (Supabase Auth)
    ApplicantView.tsx      - applicant dashboard
    AdminView.tsx          - reviewer dashboard with filters/search
    GrantForm.tsx          - create/edit a proposal
    GrantDetail.tsx        - proposal detail, review timeline, admin actions
supabase/
  schema.sql               - full DB schema + RLS policies (run once in Supabase)
netlify.toml                - Netlify build + SPA redirect config
```

## 6. Notes / next steps you may want

- **Email confirmation**: with confirmation on, new users must click the emailed link before
  their first sign-in works. Supabase's default email sender has a low rate limit — for a real
  public launch, connect a custom SMTP provider under **Project Settings → Auth → SMTP**.
- **Password reset**: not wired up yet; `supabase.auth.resetPasswordForEmail()` is the API to add
  a "Forgot password" flow if you need one.
- **File attachments**: if proposals need supporting documents, add a `Supabase Storage` bucket and
  reference the file path in the `grants` table.
"# coprateaii" 
