# Jaguar AI — Full Stack Setup Guide

React + Vite + Tailwind · Supabase (Auth + DB + Storage) · Vercel (Frontend + Edge API)

---

## Step 1 — Clone & install

```bash
git clone <your-repo-url>
cd jaguar-ai
npm install
```

---

## Step 2 — Create Supabase project

1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a name + strong DB password → Create
3. Wait ~2 minutes for provisioning

### Run the schema

1. In your Supabase dashboard → **SQL Editor**
2. Paste the entire contents of `supabase/schema.sql`
3. Click **Run**

### Create Storage bucket

1. In Supabase → **Storage** → **New bucket**
2. Name: `documents`
3. Public: **OFF** (private bucket)
4. Click Create

### Add Storage policy

In Supabase → Storage → `documents` bucket → **Policies** → New policy → Custom:

```sql
-- Allow users to manage their own folder
create policy "User folder access"
on storage.objects for all
using (
  bucket_id = 'documents'
  and auth.uid()::text = (storage.foldername(name))[1]
);
```

### Get your keys

Supabase → **Settings** → **API**:
- Copy `Project URL`
- Copy `anon / public` key

---

## Step 3 — Local environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

**Never add ANTHROPIC_API_KEY here** — it goes in Vercel only.

---

## Step 4 — Run locally

```bash
npm run dev
```

App runs at http://localhost:5173

> Note: The `/api/chat` route won't work locally without Vercel CLI.
> To test Claude locally: `npm i -g vercel` then `vercel dev` instead of `npm run dev`

---

## Step 5 — Deploy to Vercel

### Push to GitHub first

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jaguar-ai.git
git push -u origin main
```

### Connect to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Framework: **Vite** (auto-detected)
4. Click **Deploy** — first deploy will fail (no env vars yet)

### Add environment variables in Vercel

Vercel → Your project → **Settings** → **Environment Variables**:

| Key | Value |
|-----|-------|
| `VITE_SUPABASE_URL` | `https://xxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` |
| `ANTHROPIC_API_KEY` | `sk-ant-...` |

→ **Redeploy** after adding vars (Deployments → ⋯ → Redeploy)

---

## Step 6 — Configure Supabase Auth

In Supabase → **Authentication** → **URL Configuration**:

| Setting | Value |
|---------|-------|
| Site URL | `https://your-app.vercel.app` |
| Redirect URLs | `https://your-app.vercel.app/**` |

---

## Project structure

```
jaguar-ai/
├── api/
│   └── chat.js          ← Vercel Edge Function (Claude API proxy)
├── src/
│   ├── components/
│   │   └── Layout.jsx   ← Sidebar + navigation
│   ├── hooks/
│   │   ├── useAuth.jsx  ← Auth context (sign in/up/out)
│   │   └── useDocuments.js ← Upload + fetch documents
│   ├── lib/
│   │   └── supabase.js  ← Supabase client
│   ├── pages/
│   │   ├── AuthPage.jsx    ← Sign in / sign up
│   │   ├── Dashboard.jsx   ← Home overview
│   │   ├── ChatPage.jsx    ← Jaguar AI chat (Claude)
│   │   ├── NetworkPage.jsx ← Warm intro graph tool
│   │   └── DocsPage.jsx    ← File upload + management
│   ├── App.jsx          ← Router + protected routes
│   ├── main.jsx         ← React entry point
│   └── index.css        ← Global styles + Tailwind
├── supabase/
│   └── schema.sql       ← Run this in Supabase SQL editor
├── .env.example         ← Copy to .env.local
├── vercel.json          ← Vercel routing config
└── README.md
```

---

## How the API key is protected

```
Browser → /api/chat (Vercel Edge) → Anthropic API
                ↑
        ANTHROPIC_API_KEY lives here only
        Never exposed to the browser
```

Your Supabase anon key IS safe in the browser — it's designed to be public.
Row Level Security (RLS) ensures users only see their own data.

---

## Troubleshooting

**"Missing VITE_SUPABASE_URL"** → Add to `.env.local` and restart dev server

**Chat returns 500** → Check `ANTHROPIC_API_KEY` is set in Vercel env vars (not `.env.local`)

**Upload fails** → Make sure the `documents` Storage bucket exists and the RLS policy is applied

**Auth email not arriving** → Check Supabase → Authentication → Email Templates; confirm SMTP is set up or use magic link

---

## Next steps to build on this

- [ ] Add investor database page (CRUD from `investors` table)
- [ ] Let Claude read uploaded PDFs via the Anthropic documents API
- [ ] Add session history sidebar in chat (list past sessions)
- [ ] Add export to CSV for investor lists
- [ ] Add Supabase Realtime for live collab
# JaguarAI
