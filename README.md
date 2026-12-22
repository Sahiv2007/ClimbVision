# ClimbVision

An AI‑powered climbing assistant that analyzes your climbing photos/videos, suggests techniques, answers training questions with an integrated chatbot, and helps you discover nearby indoor and outdoor gyms.

---

## Why ClimbVision

After four years of climbing, progress can feel slow without access to expert feedback. ClimbVision makes high‑quality analysis and coaching more accessible so climbers improve faster. It’s for:

* **Climbers** who want affordable, actionable guidance.
* **Coaches** who want quick technique insights to support their athletes.

---

## Features

* **Upload & Analyze:** Upload a photo or frame from a climb. Get technique guidance and targeted tips.
* **AI Chatbot:** Ask training, beta, mobility, and recovery questions.
* **Gym Finder:** Find nearby indoor gyms and outdoor crags with an interactive map.
* **Account System:** Google sign‑in, profile handling, and secure sessions.

> Bonus: Map data includes restored Wisconsin routes and gyms.

---

## Tech Stack

* **Frontend:** Vite + React + TypeScript, Tailwind CSS
* **Backend:** Node.js (Express) with Drizzle ORM
* **Database:** PostgreSQL
* **Auth:** Firebase Authentication (Google OAuth)
* **AI:** OpenAI API
* **Maps:** Google Maps JavaScript API
* **Hosting/Dev:** Replit support; Firebase/other hosting compatible

---

## Repository Structure

```
climbvision/

├─ client/                          # Frontend app (Vite + React + TS)
│  ├─ src/
│  │  ├─ components/
│  │  ├─ pages/
│  │  ├─ utils/
│  │  └─ main.tsx
│  ├─ index.html
│  └─ ... (tailwind.config.ts, tsconfig.json, vite.config.ts)
├─ server/                          # Backend (Express, Drizzle, routes)
├─ shared/                          # Shared types/utilities
├─ .env.example                     # Environment variable template
├─ FIREBASE_SETUP.md                # Firebase setup notes (Replit Secrets)
├─ drizzle.config.ts
├─ package.json                     # Root scripts (or per-app if split)
├─ package-lock.json
├─ postcss.config.js
├─ replit.md
├─ components.json
```

> Note: `client/src/components/InteractiveMap.tsx` was removed in a past commit; the map logic may exist under a new path/component.

---

## Quick Start

### 1) Prerequisites

* Node.js 18+
* PostgreSQL database
* API keys: Firebase, Google Maps, OpenAI

### 2) Clone and install

```bash
git clone <your-repo-url>
cd climbvision
npm install
# or, if client/server are separate packages:
# cd client && npm install && cd ..
# cd server && npm install && cd ..
```

### 3) Configure environment

Copy `.env.example` to `.env` (or set Replit/Firebase Secrets) and fill values:

```env
# Server / session
SESSION_SECRET=

# Postgres
DATABASE_URL=
PGDATABASE=
PGHOST=
PGPORT=
PGUSER=
PGPASSWORD=

# Firebase (Vite client)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Maps + AI
GOOGLE_MAPS_API_KEY=
OPENAI_API_KEY=
```

> See **FIREBASE_SETUP.md** for detailed Firebase configuration. On Replit, use **Secrets** instead of committing `.env`.

### 4) Run locally

```bash
# If monorepo with root scripts
npm run dev

# Or separately
# In one terminal
cd server && npm run dev
# In another terminal
cd client && npm run dev
```

### 5) Build (optional)

```bash
# Client build
cd client && npm run build
```

---

## Usage

1. **Sign in** with Google.
2. **Upload** a climbing photo or select a frame from video.
3. **Analyze** to receive technique cues and suggested drills.
4. **Ask** the AI chatbot training questions.
5. **Explore** nearby gyms and crags on the map.

> Tip: For best analysis, upload a clear side or 45° angle with full body and holds visible.

---

## Architecture Overview

* **Client** calls the **Server** for analysis and data services.
* **Auth** handled by Firebase; ID tokens validated by the server.
* **DB** stores user profiles, analysis history, and favorites.
* **AI** endpoints call OpenAI with safe prompts and rate‑limits.
* **Maps** displays cached + dynamic locations. Server can enrich from route files.

---

## Scripts (examples)

```json
{
  "scripts": {
    "dev": "concurrently \"npm:dev:server\" \"npm:dev:client\"",
    "dev:client": "npm --prefix client run dev",
    "dev:server": "npm --prefix server run dev",
    "build": "npm --prefix client run build",
    "lint": "eslint ."
  }
}
```

Adjust to your actual package layout.

---

## Security & Privacy

* Do **not** commit `.env` or secrets. Use `.gitignore` and Replit Secrets.
* Limit OpenAI calls and scrub PII from prompts.
* Respect gym/crag data licenses when distributing route data.

---

## Roadmap
* [ ] Database reliability and performance: tighten schema with Drizzle migrations, add indexes, enforce constraints, improve error messages, input validation, and session handling.
* [ ] Goals and progress tracking: let users set goals (grade targets, attempts per week, mobility, projects), log sessions, see streaks and analytics, and get reminders.
* [ ] Map refinement: better clustering and performance, indoor/outdoor filters, restore missing locations, show hours and amenities, add directions links, basic offline caching.
* [ ] Live pose estimation and auto keypoints for images and video.
* [ ] Video segmentation to isolate the climber from the background for cleaner analysis.
* [ ] Personalized training plans generated from detected weaknesses.
* [ ] Coach dashboard for athlete comparisons and shared notes.
* [ ] Mobile PWA with offline mode and install prompts.
---

## Contributing

Pull requests are welcome. For major changes, open an issue to discuss what you’d like to change.

---

## License

MIT. See `LICENSE`.

---

## Contact

Created by **Sahi Vadheraju** (GitHub: **@Sahiv2007**). Questions or ideas? Open an issue or reach out.

## Database

ClimbVision stores data in PostgreSQL. Set `DATABASE_URL` (see `.env.example`); on startup the server applies any pending migrations from `./migrations` and seeds a few starter routes on an empty database. In production the server refuses to start without `DATABASE_URL`. In development, leaving it unset falls back to in-memory storage (data is lost on restart).

After changing `shared/schema.ts`, generate a migration and commit it:

```bash
DATABASE_URL=postgres://x npx drizzle-kit generate
```
