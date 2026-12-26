# SkillLoop — Learn. Earn. Build.

SkillLoop helps students go from curiosity to a real project for their school or community.

- **Learn**: 3 skills (web design, graphic design, basic coding), 3 lessons each. Every lesson has an example, a common mistake, a practice task and a 3-question quiz.
- **Earn**: 30 Skill Credits for every lesson passed for the first time. Retakes are free.
- **Build**: 60 credits unlock the project guide: six steps, project ideas and a starter page.

Credits have no cash value. They cannot be bought, sold or changed into money.

Built for Cosmo Hacks 2026 (theme: "Tech for Student & Community Life"). The design is adapted from 8B's driving school template (MIT license, see `LICENSE` and `LICENSE-8B.txt`).

## Try it now (no setup)

```bash
npm install
npm run dev
```

Open http://localhost:3000 and press **Explore without signing in**. Every screen works with no account. Progress, credits and the project guide stay in this browser.

## What is in this repo

| Path | What it is |
|---|---|
| `app/page.tsx` | Landing page (sections in `components/sections/`) |
| `app/login/page.tsx` | Sign in and create account screen |
| `app/(app)/` | App screens: `/dashboard`, `/learn`, `/lesson`, `/build`, `/wallet` |
| `components/app/` | App screens, app shell, data provider |
| `content/curriculum.json` | All lesson content, quiz questions and project guide (one source of truth) |
| `lib/curriculum.ts` | Typed access to the curriculum |
| `lib/app/engine.ts` | Explore mode rules: quiz grading, 30-credit award once, 60-credit unlock |
| `lib/supabase.ts` | Supabase client and config reader |
| `supabase/setup.sql` | Complete database setup for Supabase: tables, security rules, grading and credit functions, lesson seed |
| `scripts/build-sql.mjs` | Rebuilds `supabase/setup.sql` from `content/curriculum.json` |
| `public/config.js` | Runtime settings: Supabase URL and anon key (empty by default) |
| `public/favicon.svg` | Favicon |
| `styles/`, `lib/motion/` | Template design, scroll motion and scenes |
| `docs/CREDITS.md` | Rules for working on the template design |

## How credits work

1. Open a lesson and read the example, common mistake and practice task.
2. Answer the three quiz questions. All three must be correct to pass.
3. The first pass adds 30 credits to the ledger. A repeated pass adds nothing.
4. At 60 credits or more, unlock the project guide once. It takes 60 credits.
5. The balance is always the sum of the ledger. In live mode the database checks answers and writes credits. The ledger is append-only. Clients cannot write to it.

Lesson answers are stored in the `lesson_keys` table in live mode. Signed-in students cannot read that table; only the database grading function can. The browser demo (`Explore mode`) keeps its own copy of the answers so it works offline. Live accounts still grade every quiz and write every credit in the database.

## Turn on live accounts with Supabase

Live mode adds: email sign-in, saved progress, quiz grading and credit changes in the database, and a protected project guide unlock.

### 1. Run the database setup

1. Open your Supabase project (create one for free at supabase.com if needed).
2. Open **SQL Editor**, press **New query**, paste the whole of `supabase/setup.sql`, and press **Run**.
3. Check the result: it creates seven tables and two action functions, and seeds 3 skills and 9 lessons.

**Note:** running `setup.sql` again resets app data (progress, credits, steps). It is safe to run again while testing.

### 2. Auth settings

1. Open **Authentication > Providers**. Keep **Email** on.
2. For a smooth demo, turn **Confirm email** off. Students can then sign up and start right away. With it on, they must open a confirmation link first.
3. Open **Authentication > URL Configuration**. Set **Site URL** to your public site address, for example `https://skillloop.vercel.app`. Add the same address to **Redirect URLs**. This is needed before the deploy works, so do it again after step 4.

### 3. Add the two keys

Open **Project Settings > API** and copy two values:

- **Project URL**, for example `https://your-project.supabase.co`
- **anon public** key

Put them in **one** of these places:

- **Option A (local or static host):** edit `public/config.js`:

  ```js
  window.__SKILLLOOP_CONFIG__ = {
    supabaseUrl: 'https://your-project.supabase.co',
    supabaseAnonKey: 'your-anon-public-key'
  };
  ```

- **Option B (Vercel, recommended):** in your Vercel project, open **Settings > Environment Variables** and add:

  | Name | Value |
  |---|---|
  | `NEXT_PUBLIC_SUPABASE_URL` | your Project URL |
  | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon public key |

  Environment variables are read first. Then redeploy.

Never use the `service_role` key in `config.js`, in `NEXT_PUBLIC_*` variables or in any file. Only the public `anon` key belongs in the browser. The database security rules (RLS) protect the data.

### 4. Check it works

1. Open the app and go to **Start free** (the login page).
2. Create an account with an email and password. You land on the dashboard.
3. Pass one lesson quiz. The balance becomes 30 and the Wallet shows one `lesson_pass` entry.
4. Pass a second lesson. The balance becomes 60.
5. Open **Build** and unlock the project guide. The balance becomes 0 and the Wallet shows a `project_unlock` entry of −60.
6. Sign out and sign in again. Progress, credits and guide steps are still there.

Security checks you can run: pass the same lesson twice (only one award), try two unlocks (the second is refused), and open the browser console to confirm `lesson_keys` cannot be read.

## Put it online (GitHub + Vercel)

### 1. Upload to GitHub

This repo is a standard Next.js project at the root, so Vercel can deploy it with no settings.

- Easiest for a non-coder: on github.com, press **New repository**, name it `skillloop`, create it, then press **uploading an existing file** and drag in all files and folders except `node_modules`, `.next` and `out`.
- With git: `git add . && git commit -m "SkillLoop" && git push`.

### 2. Deploy on Vercel

1. Go to vercel.com, press **Add New > Project**, and pick your GitHub repo.
2. Keep the default settings. Framework: Next.js. Build command: `npm run build`. Output: `out` (Next.js static export writes plain HTML, CSS and JS, so it is fast and free).
3. Add the two environment variables from step 3 above, then press **Deploy**.
4. Copy your new site address, for example `https://skillloop.vercel.app`.

### 3. Set the Supabase Site URL

In Supabase, open **Authentication > URL Configuration** and set **Site URL** and **Redirect URLs** to your Vercel address. Without this, sign-up confirmation links go to the wrong place.

### 4. Connect the landing page to the app

The landing page already links to the app: **Start free** goes to `/login/`, and **Explore without signing in** goes to `/dashboard/?explore=1`. Keep the link as `/login/` or point it at your public app address.

## Publishing the site from the command line

`npm run build` writes plain HTML, CSS and JS into `out/`. You can upload `out/` to any static host (Netlify Drop, Cloudflare Pages, GitHub Pages). The same folder works on Vercel. The `config.js` file must be in `public/` before the build so it ends up in `out/config.js`.

## Change lessons or quiz answers

1. Edit `content/curriculum.json`.
2. Run `node scripts/build-sql.mjs` (or `npm run sql`). This rewrites `supabase/setup.sql` with the new content.
3. In Explore mode the new content is used at once. For live mode, run `supabase/setup.sql` again in Supabase.
4. Run `npm run build` to check the app.

## Test checklist for the demo video (2–3 minutes)

- Landing page loads; press **Explore without signing in**.
- Dashboard shows 0 credits and a next lesson.
- Open a lesson; show the example, common mistake, practice and quiz.
- Submit a wrong answer: explanations show; no credits move; retake.
- Pass the quiz: +30 credits; Wallet shows one entry with balance after.
- Pass a second lesson: balance 60.
- Open Build: unlock for 60; balance 0; the guide opens with six steps, ideas and starter code.
- Tick two guide steps; reload the page; steps stay ticked; reset demo works.
- (Live) Create an account, pass a lesson, sign out and sign in; progress stays.

## Notes

- Explore mode data key: `skillloop-learn-demo-v1` in localStorage. Press **Reset demo** in the app footer to clear it.
- `next.config.mjs` has `output: 'export'` and `trailingSlash: true` so every screen is its own static page. `allowedDevOrigins` lists the cloud preview hostnames used while building the app. Add your own dev hostname there if you need it.
- Fonts and template motion follow the original 8B template rules in `docs/CREDITS.md`. Keep every `id`, `data-8b-*` attribute and scene hook.

## License and credit

- Design and template: 8B, MIT license (`LICENSE`, `LICENSE-8B.txt`). The **Design: 8B** footer link stays.
- Photos: Unsplash license (see `CREDITS.md`).
- Libraries: Next.js, React, Tailwind CSS, Supabase JS.
