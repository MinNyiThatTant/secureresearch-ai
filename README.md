# SecureResearch AI

An evidence-grounded research platform for information security. It walks a  
researcher from a problem statement through gap analysis, idea generation,  
methodology, experiments, implementation, and writing — with every claim tied  
to a citable source.

## Running it

```bash
npm install
npm run build
npm run start     # http://localhost:3000
```

Development mode: `npm run dev`

### Demo credentials

| Email                    | Password       |
| ------------------------ | -------------- |
| `demo@secureresearch.ai` | `research2024` |

The demo workspace seeds itself on first sign-in (`/demo` signs in  
automatically). Data lives in a single SQLite file at `.data/secureresearch.db`.

## Modules

| Route             | Purpose                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| `/`               | Dashboard — projects, gaps, trends, tasks, evidence                       |
| `/projects`       | Project list; `/projects/[id]` is the per-project workspace               |
| `/gap-finder`     | Retrieve verified work, extract what it did, derive open gaps             |
| `/related-work`   | Corpus explorer with a structured comparison matrix                       |
| `/idea-generator` | Turn a gap into ranked, testable research ideas                           |
| `/methodology`    | Design the evaluation — protocol, baselines, metrics, threats to validity |
| `/experiments`    | Record runs; measured data stays separate from estimates                  |
| `/implementation` | Reproducible build recipes with complete code and troubleshooting         |
| `/writing`        | Section-by-section paper drafting with claim-to-citation mapping          |
| `/references`     | Library manager over the curated corpus, with DOI export                  |
| `/contribution`   | Contribution lab — novelty validation against prior work                  |
| `/myanmar`        | Low-resource-language research opportunities                              |
| `/settings`       | Profile and workspace preferences                                         |

## Architecture

```
src/
  app/                 Next.js App Router — pages and API route handlers
  components/          UI modules, shell (sidebar/topbar), shared primitives
  lib/
    corpus.ts          Curated academic corpus with hand-annotated extractions
    gap-engine.ts      Retrieval, comparison matrix, novelty validation
    idea-engine.ts     Idea generation and scoring
    method-engine.ts   Methodology synthesis
    experiment-engine.ts
    writing-engine.ts
    db.ts              SQLite schema + migrations
    auth.ts            Password hashing, sessions
    seed.ts            Demo workspace seeding
```

### Retrieval

`src/lib/corpus.ts` holds curated entries, each with a resolvable DOI and  
hand-annotated structured extraction (`objective`, `method`, `tech`, `results`,  
`limitations`, `gaps`). The gap engine tokenises both the query and every  
paper, scores overlap, and derives gaps from what the retrieved work  
explicitly left open — it never invents citations.

### Design system

Tokens live in `src/app/globals.css`: a 4px spacing base, a two-theme colour  
system (light and dark), and a semantic palette for success / warning / danger  
/ info / purple. Every text/background pair used in the UI meets **WCAG AA**  
(4.5:1 for body text, 3:1 for large text and non-text indicators) in both  
themes.

Responsive behaviour is mobile-first. Cards use `min-width: 0` so wide content  
(wrapping tables, long titles) scrolls inside its container instead of pushing  
the viewport horizontally.

### API

All routes under `src/app/api` require an authenticated session except  
`/api/auth/login` and `/api/auth/register`.

| Method                | Path                                                        | Purpose                |
| --------------------- | ----------------------------------------------------------- | ---------------------- |
| POST                  | `/api/auth/login`, `/api/auth/register`, `/api/auth/logout` | Session lifecycle      |
| GET                   | `/api/auth/session`                                         | Current user           |
| GET/POST              | `/api/projects`                                             | List / create projects |
| GET/PATCH/DELETE      | `/api/projects/[id]`                                        | Single project         |
| GET/POST/PATCH/DELETE | `/api/papers`                                               | Reference library      |
| GET/POST/DELETE       | `/api/experiments`                                          | Experiment runs        |
| GET/POST/DELETE       | `/api/tasks`                                                | Task list              |
| GET/POST              | `/api/drafts/[projectId]`                                   | Paper drafts           |
| GET                   | `/api/activity`                                             | Activity feed          |
| PATCH                 | `/api/settings`                                             | Profile fields         |

## Notes

- `better-sqlite3` is pinned to `^11.10.0`. The 13.x prebuilt binary segfaults  
  on file-backed databases in this environment.
- `SRAI_DATA_DIR` overrides where the SQLite file is written.



npm install better-sqlite3@^12.0.0 @types/better-sqlite3@^7.6.13
npm install