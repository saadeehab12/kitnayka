# KitnayKa? (کتنے کا؟)

**Guess the price. Beat your friends.**

KitnayKa? is a Pakistani price-guessing web game where players estimate the prices of everyday Pakistani products, street food, electronics, fashion, vehicles, and lifestyle items in PKR (`Rs.`).

---

## Features

- **Daily Challenge**: Five fixed items per PKT calendar day (`Asia/Karachi`), one completed attempt per account per day, and a dedicated daily leaderboard.
- **Quick Play**: Unlimited 5-round matches filtered by category (`Grocery`, `Food & Restaurants`, `Technology`, `Fashion`, `Vehicles`, `Lifestyle`) or random mix across 90 curated items.
- **Challenge Friends**: Private 6-character alphanumeric room codes for up to 4 players with shared items, live round progress, and tie-breaker standings.
- **Calibrated Proximity Scoring & Tie-Breakers**:
  - `1,000 pts` — Exact price guess
  - `850 – 975 pts` — Within 5% error
  - `650 – 845 pts` — 5% to 15% error
  - `400 – 645 pts` — 15% to 30% error
  - `75 – 395 pts` — 30% to 80% error (25 pts above 80%)
  - `0 pts` — 20-second timeout
  - **Tie-breaker**: Lowest cumulative percentage error (`|guess - actual| / actual × 100`).
- **Refresh-Safe Gameplay**: Active game progress, answers, and remaining 20-second round deadlines survive browser refreshes via `localStorage`.
- **Three Pakistani Site Themes (Free, No Account Needed)**: Switch instantly from the footer between **Digital Bazaar** (warm cream & Pakistan emerald), **Lahore Sandstone** (Walled City terracotta & brass), and **Karakoram Night** (northern pine dark mode & chinar gold).
- **Web Audio Sound Effects**: Synthesized sound effects for countdown ticks, exact/good guesses, and round victory fanfares with an accessible toggle switch in the footer and gameplay HUD.
- **Firebase Online Sync + Guest Demo Fallback**: Pre-configured with Firebase (`firebase-applet-config.json`) for Google Sign-In, verified Firestore leaderboards, and live 4-player friend rooms, plus offline/local Guest Mode (`localStorage` + `BroadcastChannel`).

---

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Type Check

```bash
npm run lint
npm run build
npm run preview
```

---

## Environment Variables

`firebase-applet-config.json` is already included for instant setup, or you can override it by copying `.env.example` to `.env`:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Optional | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Optional | Firebase Auth domain (`your-project.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Optional | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Optional | Firebase Web App ID |
| `VITE_FIREBASE_DATABASE_ID` | Optional | Firestore database ID (defaults to `(default)`) |

> **Security Note:** Never commit private service-account secrets. Only `VITE_FIREBASE_*` public Web SDK config variables belong in client builds.

---

## Deploying to Vercel via GitHub

1. Push this repository to GitHub (via Google AI Studio GitHub integration or `git push`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects Vite (`Build Command: npm run build`, `Output Directory: dist`). `vercel.json` is included for client-side SPA routing.
4. Deploy. Guest mode, Daily Challenge, Quick Play, themes, and sound effects work immediately.
5. To enable **Google Sign-Up / Sign-In** on your live Vercel domain, add `kitnayka.vercel.app` (and any preview domains) under **Firebase Console (`micro-figure-701dl`) → Authentication → Settings → Authorized domains**. Live Verified Online leaderboards are publicly readable immediately.

---

## Demo Data Transparency

All 90 items in `src/data/questions.ts` use clearly labeled demo reference PKR snapshots (`isDemoData: true`) for gameplay and are not presented as live market price feeds. Demo/local leaderboard rankings are strictly separated from verified online rankings.
