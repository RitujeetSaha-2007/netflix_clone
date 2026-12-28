# StreamFlix — Full-Stack Netflix Clone

A portfolio-grade Netflix clone built with **Next.js (App Router)**, **TypeScript**, and **Vanilla CSS**, featuring multi-profile persistence, server-side TMDB API proxying, debounced live search, interactive detail modals, and embedded trailer playback.

## Key Features

- **"Who's Watching?" Multi-Profile System** — Select, create, or remove profiles with custom avatar gradients and a **Kids Mode** toggle that filters mature genres.
- **Per-Profile Persistence** — Independent **My List** and **Continue Watching** rows saved per profile via `localStorage`.
- **Secure TMDB API Proxy** — Server-side Next.js Route Handlers (`/api/movies/search` and `/api/movies/[type]/[id]`) keep `TMDB_API_KEY` private on the server, with an automatic offline fallback catalog when no key is configured.
- **Debounced Live Search** — `350ms` debounced search with `AbortController` request cancellation to prevent race conditions.
- **Interactive Detail & Trailer Modals** — View cast, genres, runtime/seasons, clickable **More Like This** recommendations, and play trailers in a keyboard-accessible modal (`Escape` to close).
- **Cinematic UI & Skeletons** — Scroll-aware navbar, hero billboard with vignette gradients, smooth horizontal carousels, and shimmer loading skeletons.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers)
- **Language:** TypeScript
- **Styling:** Vanilla CSS with CSS Custom Properties & CSS Modules
- **Media Data:** TMDB API + Built-in SVG Fallback Catalog

## Getting Started

```bash
git clone https://github.com/RitujeetSaha-2007/netflix_clone.git
cd netflix_clone
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional: Connect Live TMDB Data

1. Get a free API key from [TMDB Settings](https://www.themoviedb.org/settings/api).
2. Add it to `.env.local`:
   ```env
   TMDB_API_KEY=your_actual_tmdb_api_key
   NEXT_PUBLIC_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p
   ```
3. Restart `npm run dev`.

## Deploying to Vercel

1. Push your repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add `TMDB_API_KEY` and `NEXT_PUBLIC_TMDB_IMAGE_BASE_URL` in **Project Settings → Environment Variables**.
4. Deploy!
