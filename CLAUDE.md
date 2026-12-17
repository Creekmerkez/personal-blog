# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server at http://localhost:5173
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run lint       # ESLint (strict: max-warnings 0)
npm run deploy     # Build + deploy to GitHub Pages via gh-pages
npm test           # Vitest unit/component tests
npm run test:e2e   # Playwright end-to-end tests
```

## Architecture

React 18 SPA built with Vite. Deployed to GitHub Pages (CNAME file sets the domain).

**Component layout (top to bottom on the page):**
1. `Header.jsx` — Full-width video banner with custom YouTube-style controls (play/pause/mute/seek). Handles loading and error states.
2. `MainContent.jsx` — Bio text, books section, Instagram feed, YouTube gallery. Also mounts the floating Q&A button.
3. `QAChat/` — Draggable floating button + modal with 54 bilingual (Ukrainian/English) Q&A pairs. Data lives in `qaData.js` as a static array.
4. `Footer.jsx` — LinkedIn CTA.

**Organizer web app (`/organizer/`):** a separate, private React app built as a second Vite entry (`organizer/index.html`, code in `src/organizer/`). It is a web port of the native iPhone app in the `daily-organizer-ios` repo and uses the same backup file format (dates as seconds since 2001, password files as AES-GCM + PBKDF2-SHA256). All data stays on the device in IndexedDB; nothing is sent anywhere, except journal entries the owner publishes to the blog. It has its own manifest and service worker in `public/organizer/` for home-screen install and offline use, and `noindex`. Keep it out of the site navigation. `?demo&today=yyyymmdd` shows sample data in memory only, for screenshots. Built-in game ideas for Son → Games live in `src/organizer/content/games.js` (the owner sends screenshots, Claude turns them into short step-by-step entries, appended with the next number; `games.test.js` checks each entry is complete). No photos from other apps: emoji only. The Zkouška tab (Czech exam topics to learn by heart) starts from the owner's 20 topics in `src/organizer/content/examTopics.js`, copied into her data once on the first visit; after that they are edited in the app, not in that file. Exercises: a task with "Run or workout" on asks which one when checked; workouts alternate Day A / Day B (`src/organizer/lib/exercises.js`), and runs and workouts go into a history; all of it (choosing Day A or B, editing them, the history) is in the sheet the task opens on Today. Statistics (by year, month, weekday, a month calendar, CSV export) open from the chart icon on Today and from that sheet (`src/organizer/screens/StatsScreen.jsx`, `lib/stats.js`). The owner's plans and old history are not in the code: they come in as an `organizer-exercise-log` file through Settings → Import Data.

**Blog (`/blog`, `BlogPage.jsx`):** shows `public/blog/posts.json`, which the organizer writes: a journal entry's "Show on jmerkusheva.com" switch commits the post (Ukrainian + EN/CZ translations, photos into `public/blog/photos/`) to `main` with a GitHub token stored on the phone (`src/organizer/lib/publish.js`). The `deploy.yml` workflow rebuilds the site on every push to `main`. Don't hand-edit or commit `posts.json` from a branch: it belongs to the organizer.

**České Reálie page (`/ceske-realie`, `CeskeRealiePage.jsx`):** the book's two reels are served from `public/videos/` with a poster taken from a frame of each video (never a black box). The list and their players are in `reelPlayers.js`: the players live for the whole visit so the visitor's first tap anywhere on the site lets them play with sound on iPhone. The reel most on screen plays with sound, the other pauses; the player's buttons appear only after a tap. The site's background music (`BackgroundMusic.jsx`) keeps quiet on this page (`QUIET_PAGES` in `SiteNav.jsx`). To replace a reel, re-encode it (H.264 CRF ~27, AAC 96k, faststart), take a new poster frame, and bump the `?v=` on its URLs so phones don't show the cached cut.

**Content is hardcoded in components** — no CMS or database. To update bio text, books, or Q&A answers, edit the relevant component directly. Book data is in `BooksSection.jsx`, Q&A data in `src/components/QAChat/qaData.js`.

**Styling:** One CSS file per component in `src/styles/`. No CSS modules or utility frameworks — plain vanilla CSS. Mobile breakpoints at `600px` and `768px`. Global styles in `global.css`, fonts in `fonts.css`.

**Path alias:** `@` resolves to `./src` (configured in `vite.config.js`).

## ESLint

Uses ESLint 9 flat config (`eslint.config.js`). The `--max-warnings 0` flag means any warning is a build failure. Run `npm run lint` before committing.

## Skill routing

Many skills are installed in `.agents/skills/`. Apply them automatically when a request matches — the user should never have to name one. Use this table; do not wait to be asked.

| When the request is about | Use |
|---|---|
| Adding/changing animation, motion, transitions, "make it feel alive" | `animate` |
| Critiquing motion that already exists | `review-animations` |
| Auditing motion across the whole codebase | `improve-animations` |
| UI polish, spacing, component feel, visual detail | `emil-design-eng` |
| Gestures, springs, sheets, drag/swipe, translucency | `apple-design` |
| A bug, test failure, or unexplained behavior | `systematic-debugging` |
| A small, contained bug fix | `surgical-patch` |
| Restructuring code without changing behavior | `safe-refactor` |
| Building a new feature or a whole new section | `lean-build` |
| Before claiming anything is done, fixed, or ready to deploy | `verification-before-completion` |
| Reviewing a diff for bloat / over-engineering | `ponytail-review` |
| Choosing a library or adding a dependency | `pick-ui-library` |
| General judgment on any coding task: keep it small, no speculative abstraction | `karpathy-guidelines` |

Only on explicit request (these interview the user, so never fire them unprompted): `grill-me`, `discovery-interview`, `brainstorming`, `ponytail`, `kaizen`.

Never auto-apply:
- `caveman*` — `caveman-setup` and `caveman-discover` route this project's LLM traffic (and in BYOK mode, a real provider API key) through the third-party `gateway.caveman.so`. Do not run them against the Worker or the AI chat. `caveman` itself compresses replies into terse shorthand, which is wrong for this user.
- `using-superpowers` — demands a skill invocation before every reply, including simple status questions.
- `write-swift`, `animate-expo`, `ask-sonner`, `migration`, `using-git-worktrees` — wrong stack or no such workflow in this repo.

When two skills overlap, pick the most specific one and use it alone. Do not stack four philosophy skills onto one small change.
