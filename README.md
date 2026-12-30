# 🚂 KidLoco

**Drive a real train from the driver's seat!** A kid-friendly train driving
game built on real driver's-view YouTube videos, embedded through YouTube's
official player (one route with the creator's explicit permission; the rest
are videos whose uploaders allow embedding — see ROUTES.md). Pick a route, press **POWER**, stop at every station, open the
**DOORS**, toot the **HORN**, earn stars and a driver rank.

Eight playable routes (see ROUTES.md / src/routes.ts), route picker with
country filter, driver name profile, local leaderboard,
optional shared Supabase leaderboard, PWA install, credits/safety page.
No chat, no accounts, no personal data beyond a made-up driver name.

## How driving & scoring work

- **Timestamp = position.** Each route lists station stops as video
  timestamps (`src/routes.ts`). The game reads the player's current time to
  know where the train is; the speedo shows `baseSpeedKmh × playbackRate`
  (simplified model — the footage is the ground truth).
- **Big kid buttons, all outside the player:** ⚡ POWER raises the power
  notch (playback rates 0.5×/1×/1.5×/2×), 🛑 BRAKE lowers it (notch 0 =
  pause), 🚪 DOORS opens/closes at stations, 📣 HORN toots.
- **Forgiving stops:** braking to a halt within ±20 video-seconds of a
  station counts as stopping there — within 5s = 300 pts (perfect!),
  12s = 200, 20s = 100. Stopping early is fine; just power up again.
  Rolling past a station costs 50 pts and the game carries on.
- **Points:** doors open +50, doors close +50, horn +10 (capped), finishing
  the trip +200. Stars at 35% / 60% / 85% of the route maximum; ranks from
  🌱 Trainee Driver to 🏆 Master Driver.
- **Sound is simulated** (WebAudio): the video stays muted; horn/whistle and
  engine hum vary by train type (electric / diesel / steam).

## YouTube compliance (do not break)

Per the YouTube Developer Policies:

- **Nothing is ever drawn over the YouTube player rectangle** — no badges,
  buttons, text or overlays. Every control/readout lives outside it
  (below in portrait, beside in landscape), and the player keeps exact 16:9.
- Playback is plain `playVideo` / `pauseVideo` / `setPlaybackRate` via the
  IFrame API, cued once at the route start via the `start` playerVar.
  **No seek-loops, no forced reloads, no hiding controls/title/branding.**
- Plays stay views on the creator's channel; creator credit + channel link
  are shown on the route card, drive screen and credits page.
- Prefer routes whose creator has said yes (only Barrie's so far). Other
  routes must at least have embedding allowed by the uploader (oEmbed 200,
  recorded per route as `consent: 'embed-allowed-only'` in src/routes.ts);
  re-check periodically and drop a route if embedding is switched off or
  the creator asks. Estimated stop times are flagged in the UI.

## Run locally

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check + production build into dist/
```

Works fully with no backend: driver name + scores live in `localStorage`.

## Adding a route

1. Get the video creator's permission where possible; otherwise verify
   embedding is allowed (oEmbed 200) and record that honestly in `consent`.
2. Note the timestamp (seconds) when the train is stopped at each station;
   mark guessed timestamps `estimated: true` until calibrated.
3. Add an entry to `src/routes.ts` (copy an existing one). Picker, drive
   screen, scoring, sounds and leaderboard pick it up automatically.

## Going live — setup steps

Same free stack as TRNSPTTR: GitHub + Cloudflare Pages + Supabase.
Nothing below has been created yet; this repo is local only.

### 1. GitHub repo `kidloco`

- **Gordon clicks:** github.com → New repository → name `kidloco` (public or
  private — Cloudflare Pages works with either) → Create. Don't add a
  README/gitignore (this folder already has them).
- **Muse (browser/terminal):** `git init`, commit this folder, add the
  remote, push. (Needs Gordon's GitHub sign-in in the browser if the saved
  login doesn't work.)

### 2. Cloudflare Pages

- **Gordon clicks:** Cloudflare dashboard → Workers & Pages → Create →
  Pages → Connect to Git → pick `kidloco` → framework preset **Vite** →
  build command `npm run build`, output directory `dist` → Deploy.
  (Or Muse drives this in the browser with Gordon signed in and approving.)
- Result: `https://kidloco.pages.dev` (or similar). Custom domain later if
  wanted — Gordon's call.

### 3. Supabase shared leaderboard (optional, can add later)

- **Gordon clicks:** supabase.com (sign in with GitHub) → New project →
  name `kidloco`, pick a region near Australia (e.g. Sydney), set a database
  password and keep it somewhere safe → Create.
- **Muse (browser, with Gordon signed in) or Gordon pastes:**
  Dashboard → SQL Editor → New query → paste all of
  [`supabase/schema.sql`](supabase/schema.sql) → Run. This creates the
  `scores` table with RLS: public can read the board and submit a score
  (driver name + score + stars only), nobody can edit/delete via the API.
- **Env vars** (Cloudflare Pages → project → Settings → Environment
  variables, Production + Preview; also `.env.local` for local dev — see
  `.env.example`):
  - `VITE_SUPABASE_URL` — Supabase → Settings → API → Project URL
  - `VITE_SUPABASE_ANON_KEY` — Supabase → Settings → API → **anon /
    publishable** key. ⚠️ Never the `service_role` / secret key.
- Redeploy after setting env vars. The app detects them automatically:
  with them, scores go to the shared board; without, local-only.
  The UI labels which board you're seeing.

### Who does what, in short

| Step | Gordon | Muse |
| --- | --- | --- |
| Create GitHub repo / Supabase project / Cloudflare project | Clicks + sign-ins (accounts are his) | Guides, or drives browser with him signed in |
| Push code, wire build settings | Approves | Does it |
| Run `schema.sql`, set env vars | Approves / pastes keys via secure prompt | Does it in browser, never records key values |
| Test on phone | Plays it, reports back | Fixes |

## Project layout

```
src/routes.ts               route catalogue — add routes here
src/App.tsx                 home (profile + picker + board), credits/safety
src/components/DriveScreen.tsx  player + driver's desk, scoring
src/components/Leaderboard.tsx  per-route top drivers
src/lib/youtube.ts          IFrame API loader (compliance notes inside)
src/lib/sound.ts            WebAudio horn/engine/doors/chime
src/lib/scores.ts           profile + local/shared scores
src/lib/supabase.ts         optional client from VITE_ env vars
supabase/schema.sql         scores table + RLS
public/                     PWA manifest, icon, service worker, _redirects
```
