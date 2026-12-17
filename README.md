# KitnayKa? (کتنے کا؟)

**Guess the price. Beat your friends.**

KitnayKa? is a Pakistani price-guessing web game where players estimate the prices of everyday Pakistani products, street food, electronics, fashion, vehicles, and lifestyle items in PKR (`Rs.`).

---

## Features

- **Daily Challenge**: Five fixed items per PKT calendar day (`Asia/Karachi`), one completed attempt per account per day, and a dedicated daily leaderboard.
- **Quick Play**: Unlimited 5-round matches filtered by category (`Grocery`, `Food & Restaurants`, `Technology`, `Fashion`, `Vehicles`, `Lifestyle`) or random mix across 66 curated items.
- **Challenge Friends**: Private 6-character alphanumeric room codes for up to 4 players with shared items, live round progress, and tie-breaker standings.
- **Accurate Scoring & Tie-Breakers**:
  - `1,000 pts` — Exact price guess
  - `800 pts` — Within 5% error
  - `600 pts` — Above 5% up to 10% error
  - `400 pts` — Above 10% up to 20% error
  - `100 pts` — Above 20% error
  - `0 pts` — 20-second timeout
  - **Tie-breaker**: Lowest cumulative percentage error (`|guess - actual| / actual × 100`).
- **Refresh-Safe Gameplay**: Active game progress, answers, and remaining 20-second round deadlines survive browser refreshes via `localStorage`.
- **Demo Mode + Optional Firebase Online Sync**: Runs immediately out-of-the-box without external credentials in Demo Mode (`localStorage` + `BroadcastChannel` for local multi-tab rooms), and upgrades seamlessly to Google/Email Auth, verified Firestore leaderboards, and cross-device live friend rooms when Firebase env vars are provided.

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

Copy `.env.example` to `.env` (optional — leave blank to run in Demo Mode):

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

## Firebase Configuration (Optional Online Mode)

1. Create a free Spark-tier project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** providers you want to support (**Google** and/or **Email/Password**).
3. Add your local and Vercel production domains under **Authentication → Settings → Authorized domains**.
4. Provision **Cloud Firestore** and deploy the included `firestore.rules` file:
   ```bash
   firebase deploy --only firestore:rules
   ```
5. Paste your Web App config values into `.env` (local) or Vercel Environment Variables.

---

## Deploying to Vercel via GitHub

1. Push this repository to GitHub (via Google AI Studio GitHub integration or `git push`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects Vite (`Build Command: npm run build`, `Output Directory: dist`). `vercel.json` is included for client-side SPA routing.
4. (Optional) Add `VITE_FIREBASE_*` environment variables in Vercel Project Settings → Environment Variables, then deploy.

---

## Demo Data Transparency

All 66 items in `src/data/questions.ts` use clearly labeled demo reference PKR snapshots (`isDemoData: true`) for gameplay and are not presented as live market price feeds. Demo/local leaderboard rankings are strictly separated from verified online rankings.
