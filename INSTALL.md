# SecureResearch AI — Download Bundle

Everything needed to run the platform locally. The database is **not** included:
it is created and seeded automatically on first sign-in.

## Requirements

- Node.js 20 or newer (`node -v`)
- npm 10 or newer

`better-sqlite3` compiles a native module on install. On macOS you may need the
Xcode command line tools (`xcode-select --install`); on Linux, `build-essential`
and `python3`. Most platforms download a prebuilt binary and skip compilation.

## Run it

```bash
cd secureresearch-ai
npm install
npm run build
npm run start          # http://localhost:3000
```

Development mode with hot reload:

```bash
npm run dev
```

### Sign in

| Email                    | Password       |
| ------------------------ | -------------- |
| `demo@secureresearch.ai` | `research2024` |

The demo account is created automatically the first time the server touches the
database, and its workspace is seeded with sample projects, corpus entries,
experiments, and drafts. Opening `/demo` signs you in without typing anything.

To start from an empty database, stop the server and delete `.data/`. It is
recreated on the next request.

## What's in here

```
secureresearch-ai/
├── src/
│   ├── app/               Next.js App Router — 15 pages + 13 API routes
│   │   ├── api/           auth, projects, tasks, papers, experiments,
│   │   │                  drafts, activity, settings
│   │   └── */page.tsx     one folder per module
│   ├── components/        feature components + shell (sidebar, topbar)
│   └── lib/               db, auth, seed, and the six research engines
├── screenshots/           captured views of each major screen
├── package.json
├── package-lock.json      pinned dependency tree — install with `npm ci`
└── README.md              module-by-module documentation
```

### The six engines

Each lives in `src/lib/` and is plain TypeScript with no framework coupling, so
they can be unit-tested or reused outside the UI.

| File                 | Responsibility                                              |
| -------------------- | ----------------------------------------------------------- |
| `gap-engine.ts`      | Extracts verified findings, derives open gaps                |
| `idea-engine.ts`     | Ranks candidate ideas against a gap                          |
| `method-engine.ts`   | Builds evaluation protocols, baselines, threats to validity  |
| `experiment-engine.ts` | Separates measured data from estimates                     |
| `writing-engine.ts`  | Maps drafted claims to citations                             |
| `corpus.ts`          | The curated security literature corpus                       |

### Notes

- **Database:** SQLite via `better-sqlite3`, one file at `.data/secureresearch.db`.
  Schema and seed live in `src/lib/db.ts` and `src/lib/seed.ts`.
- **Pinned dependency:** `better-sqlite3` is held at `^11.10.0`. Version 13.x
  segfaulted in the build sandbox; that was an environment issue rather than an
  application one, but it is untested here. Try 13.x on your machine before
  upgrading, and roll back if the server dies on startup.
- **Auth:** cookie-based sessions, passwords hashed with `scrypt`. The session
  secret is generated per install. This is demo-grade auth — put real
  authentication and HTTPS in front of it before exposing it publicly.
- **Styling:** Tailwind CSS v4 through PostCSS. Design tokens and theme
  variables live in `src/app/globals.css`. Light and dark themes both meet
  WCAG AA contrast.

## Screenshots

| File                          | Screen                                  |
| ----------------------------- | --------------------------------------- |
| `final-signin.png`            | Sign-in                                 |
| `final-dashboard.png`         | Dashboard                               |
| `final-gap-finder.png`        | Gap Finder                              |
| `final-related-work.png`      | Related Work / comparison matrix        |
| `final-implementation.png`    | Implementation Lab                      |
| `final-myanmar.png`           | Myanmar language module                 |
