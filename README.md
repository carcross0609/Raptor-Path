# Raptor Path

A local-first training app for one person: a high-school senior working toward an Air Force pilot slot through Texas A&M and AFROTC Det 805. It tracks the timeline from now to commissioning, logs flying, fitness, grades and test scores, runs original AFOQT/TBAS-style practice drills, estimates the Order of Merit, and keeps every fact tied to a source with a re-verify date.

Everything stays on the device. No accounts, analytics or trackers, and no network calls beyond loading the app itself. Once loaded, it works offline as an installable PWA.

## Setup

Requires Node 20+.

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) and production build with the service worker |
| `npm run preview` | Serve the production build |
| `npm test` | Vitest unit and component tests, run with `TZ=America/Chicago` |
| `npm run test:e2e` | Playwright: builds, serves on port 4174, runs the smoke and offline tests |
| `npm run lint` / `npm run format` | ESLint / Prettier |
| `npm run typecheck` | `tsc -b` only |

The first time you run e2e tests, install the browser with `npx playwright install chromium`.

**Installing on a phone:** deploy `dist/` to any static host that serves HTTPS and falls back to `index.html` for unknown paths. Open it in Safari or Chrome and choose *Add to Home Screen*. The service worker precaches every page, the KaTeX fonts and the course content.

## Project layout

```
src/
  types.ts            all data types
  db.ts               Dexie database, settings helpers
  hooks.ts            live-query hooks (settings, milestones, Order of Merit state, now/today)
  lib/                pure logic: dates, calc (hours, scores, OM, GPA), srs, rng, seed, backup
  content/            facts, milestones, course Markdown, vocab, aviation bank, routine, medical, study
  practice/           drill generators, SVG visuals, DrillRunner
  components/         UI kit, Layout, Markdown renderer, SourceChip, RecordEditor
  pages/              one file per route (Home = title page at /, Dashboard at /dashboard)
  test/               Vitest tests
e2e/                  Playwright tests
```

## Data model

The app stores everything in IndexedDB (database `raptor-path`) through Dexie. Types live in `src/types.ts`. The schema is in `src/db.ts`.

| Table | Holds |
| --- | --- |
| `milestones` | Timeline and checklist items: phase, due or target date, critical flag, done, notes |
| `facts` | Sourced facts: statement, source URL, confidence, `verifiedOn`, `reverifyBy`, caveat |
| `afoqt`, `tbas`, `pcsm` | Test attempts and PCSM records; AFOQT attempts are marked practice or official |
| `flights`, `sims` | Logbook and simulator sessions; sims are tagged with a syllabus block |
| `fitness`, `workouts` | Fitness test results and daily training |
| `grades`, `leadership` | GPA terms and leadership or activity entries |
| `practice` | One row per finished drill set: drill, mode, seed, attempted, correct, seconds per item |
| `vocab` | Spaced-repetition cards (SM-2 ease, interval, `dueOn`) |
| `reading`, `medical` | Reading list and medical-prep tracker items |
| `routineLog`, `reviews` | Daily routine check-offs and weekly reviews |
| `kv` | Settings, Order of Merit inputs and weights, and other small state |

All dates are `YYYY-MM-DD` strings in local time (America/Chicago). `src/lib/dates.ts` parses them as local dates, never as UTC, so a date never moves by a day. Deadlines count down to the end of their local day.

Seeding (`src/lib/seed.ts`) runs on every start and adds only rows whose ids are missing. It never overwrites your edits. New facts and milestones shipped in an update therefore appear without touching your data.

## Adding or re-verifying facts

Facts live in `src/content/facts.ts`. Each one needs:

- a stable `id` (course modules reference it as `{{fact:id}}`),
- a `statement` in plain words,
- `sourceTitle` and `sourceUrl` pointing at the primary source,
- `confidence`: `official` (Air Force, AFROTC, FAA), `university` (Texas A&M, Det 805) or `secondary`,
- an optional `caveat`.

`verifiedOn` is set to `SEED_VERIFIED_ON`. `reverifyBy` is six months later for deadlines and scoring rules (`short: true`) and twelve months later for everything else.

**To add a fact:** add it to the `seeds` array, cite it in a course module with `{{fact:your-id}}`, and run `npm test`. The test checks that every fact has an https source and a re-verify date later than its verified date.

You can also add a fact from the Facts page (**Add fact**). It requires a statement, source title and http(s) URL, and asks how many months until re-verify. Facts added this way live only in your local data and backups.

**To re-verify in the app:**
1. Open the Facts page and turn on **Stale only**.
2. For each fact, open its source.
3. If the statement changed, edit it in place.
4. Press **Re-verified today**. That sets `verifiedOn` to today and pushes `reverifyBy` out by the fact's usual interval.

**To re-verify in code:** update the statements, then bump `SEED_VERIFIED_ON` and the `SHORT`/`LONG` dates. Because seeding never overwrites, code changes reach only fresh installs. An existing install keeps its own copy, so make the same edits on the Facts page or restore from a backup.

A fact past its `reverifyBy` date shows as **stale** (amber) wherever it appears, and the Facts page shows how many are stale.

## Backing up your data

Settings → **Export backup** downloads `raptor-path-backup-YYYY-MM-DD.json` with every table. **Import backup** checks the file, then replaces all data with it. **Reset** requires typing `RESET`. The flight log can also be exported as CSV from Logs → Flights.

The data lives only in this browser on this device. Clearing site data, or the browser evicting storage, deletes it. Export a backup at least weekly and keep copies somewhere you control, such as iCloud Drive.

## Content rules

These are the rules for anyone editing content:

1. **No official test material.** Every practice item is original and generated by code from a seed. Do not copy official AFOQT or TBAS questions or reproduce the AFOQT Information Pamphlet. Drills practice the same skills in our own formats, and the orientation drill is labeled "Practice only, not the real TBAS."
2. **No guarantees.** Never promise a scholarship, a pilot slot or a score. The Order of Merit estimator always shows: "AFROTC does not publish board cutoffs. This is an estimate using published weights. Confirm the current formula with Det 805."
3. **Every fact has a source.** Every fact needs a source URL, a verified date and a re-verify date. If a claim can't be sourced, leave it out or label it as an estimate.
4. **No medical advice.** The medical page explains the process and tracks paperwork. For anything about a specific condition, it points to the flight surgeon and DoDMERB.
5. **Privacy.** No network calls, analytics, CDN fonts or third-party scripts. External source links open only when you click them.
6. **Math is KaTeX.** Write math as `$...$` or `$$...$$` in Markdown. Write dollar amounts as plain text ("$18,000"); the renderer won't treat a `$` followed by a digit as math.
