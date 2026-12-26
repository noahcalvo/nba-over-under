# League Season Progress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Season progress" chart on the league Overview: every manager's projected points per day (last 2 weeks) and per week (full season).

**Architecture:** `team_results` stores each team's completed games as (Central day, W/L), kept in step with `team_records`.
A pure model replays `computeStandings` over those days on the server; only the chart's points are streamed to the client.

**Tech Stack:** Next.js 16.5, React 19, TypeScript strict, Drizzle ORM (Postgres / PGlite), Tailwind v4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-26-league-season-progress-design.md`

## Global Constraints

- `src/lib/` stays pure (no React, `next/*`, `server-only`), test-first, tests colocated.
- Points come only from `computeStandings`; never re-implement scoring.
- Tunable numbers live in `src/config/`. Colors are tokens, never raw hex in components.
- A results failure never fails or delays a records refresh, and never breaks the Overview.
- No horizontal page scroll at 375px or 1440px; 12 managers must stay readable.
- Copy for each state is fixed in the spec.

## Review Focus

1. Stored records newer than the results (after a commissioner refresh): the last point still equals the standings and `behind` is true. Task 2.
2. Results newer than the records: games past the record's count are ignored. Task 2.
3. Two games on one Central day, or a late West Coast tip-off (next day in UTC): counted on the Central day. Task 1.
4. ESPN fails for one team: the other teams are saved and the failed one is retried next run. Task 1.
5. Managers tied or nearly tied: their end labels don't overlap. Task 2 (`spreadLabels`).

---

### Task 1: Store game results

**Files:** Create `src/lib/league-progress/results.ts` (+ test), `src/db/results.ts` (+ test), `src/server/league-progress.ts`,
`drizzle/0009_team_results.sql` (generated). Modify `src/db/schema.ts`, `src/server/game-log.ts`,
`src/app/api/cron/refresh-records/route.ts`, `src/app/api/leagues/[leagueId]/records/refresh/route.ts`.

**Produces:**

```ts
// src/lib/league-progress/results.ts
export interface DayResult { day: string /* Central YYYY-MM-DD */; result: GameResult }
export type SeasonResults = Readonly<Record<TeamId, readonly DayResult[]>>;
export function dayResults(log: GameLog): DayResult[] | null; // completed games; null when one has no date
export function encodeResults(results: readonly DayResult[]): string; // "2026-10-21W,2026-10-23L"; "" when empty
export function decodeResults(text: string): DayResult[];
export function recordThrough(results: readonly DayResult[], day: string): TeamRecord;
export function coversRecord(results: readonly DayResult[], record: TeamRecord): boolean; // first gamesPlayed(record) results give the record
export function staleTeams(records: SeasonRecords, results: SeasonResults): TeamId[];
// src/db/results.ts
export async function loadSeasonResults(db: Db | Tx, season: number): Promise<SeasonResults>;
export async function refreshSeasonResults(db: Db, season: number, source: GameLogSource): Promise<{ updated: TeamId[]; failed: TeamId[] }>;
// src/server/game-log.ts
export const freshGameLogSource: GameLogSource; // uncached ESPN, or the mock with RECORD_SOURCE=static
// src/server/league-progress.ts
export async function syncSeasonResults(season: number): Promise<void>; // never rejects; no-op with RECORD_SOURCE=static
```

- [ ] Tests for `results.ts`: a `2026-10-22T02:30:00Z` tip-off is day `2026-10-21`; upcoming games dropped; undated completed game → null; encode/decode round trip and `""` ↔ `[]`; `recordThrough` includes that day's games; `coversRecord` true when longer than the record with matching wins, false when short or wins differ, true for 0–0 with no results; `staleTeams` lists only teams that don't cover.
- [ ] Table `team_results`: `season smallint`, `team_id text`, `games text` (encoded), `updated_at timestamptz default now()`, primary key (season, team_id). Generate with `npm run db:generate -- --name team_results`.
- [ ] PGlite tests for `src/db/results.ts`: first run stores every team with a record; second run fetches nothing; after one record moves only that team is fetched; one rejecting team lands in `failed`, the rest are saved; a log with fewer completed games than stored never replaces it; seasons are separate.
- [ ] Cron: after a successful refresh of a season, `await syncSeasonResults(season)`. Commissioner's route: after a successful refresh, `after(() => syncSeasonResults(season))`.

### Task 2: Points over time

**Files:** Create `src/config/league-progress.ts` (`LEAGUE_PROGRESS = { recentDays: 14 }`), `src/lib/league-progress/progress.ts`,
`src/lib/league-progress/labels.ts` (+ tests). Modify `src/lib/chart-window.ts`, `src/lib/format.ts`, `src/server/league-progress.ts`.

**Produces:**

```ts
export type ProgressStatus = "draft" | "no_games" | "no_history" | "ready";
export interface ProgressPoint { day: string; totals: Readonly<Record<string, number>> } // manager id → projected total
export interface LeagueProgress { status: ProgressStatus; daily: ProgressPoint[]; weekly: ProgressPoint[]; behind: boolean }
export function leagueProgress(league: ScoringInput, teams: readonly Team[], results: SeasonResults): LeagueProgress;
export function spreadLabels(ys: readonly number[], gap: number, min: number, max: number): number[]; // same order as input
export function spacedTicks(xs: readonly number[], minGap: number): number[]; // indices, ascending, always keeping the last
export function pointsAxis(values: readonly number[]): YAxis; // chart-window.ts
export function formatMonthDay(day: string): string; // "Dec 13"
export async function readLeagueProgress(league: League, teams: Team[]): Promise<LeagueProgress | null>; // server; null = read failed
```

- [ ] Tests for `leagueProgress`: each status; starts on the first day every drafted team has played; daily is at most 14 consecutive calendar days ending on the last result day; weekly is first day, Sundays, last day, without duplicates; last point equals `computeStandings(…, "projected")` totals even when behind; a middle day equals `computeStandings` with hand-made records; results past the record ignored; undrafted teams never matter.
- [ ] Tests for `spreadLabels` (gaps kept, bounds kept, order kept), `spacedTicks`, `pointsAxis([-3.2, 7.9])` → `{ min: -5, max: 10, ticks: [-5, 0, 5, 10] }`, `pointsAxis([2, 2])` → 0–4 by 1.

### Task 3: The chart on the Overview

**Files:** Create `src/components/overview/LeagueProgressPanel.tsx`, `LeagueProgressChart.tsx`, `src/components/ui/chart.ts`
(`useSize`, `linePath`, moved from `SeasonProgressChart.tsx`), `src/components/ui/seat-colors.ts`. Modify `ManagerAvatar.tsx`,
`SeasonProgressChart.tsx`, `LeagueOverview.tsx` (optional `progress?: Promise<LeagueProgress | null>`), the Overview page,
`globals.css` (`--color-seat-line-1…12`), `CLAUDE.md`.

- [ ] Line tokens (validated on `ink-850`: seats 1–4 pass all-pairs CVD, normal-vision and contrast): `#2f6bea #1fae62 #86d8ff #b679ff #f0692e #f0609a #1fa3bd #d6a312 #a9b4c2 #d65cf0 #8fc92b #c08a6e`.
- [ ] Panel: heading, subtitle, range control, chart, legend, notes; skeleton while streaming; every state in the spec.
- [ ] Chart: time-scaled x, zero line, thin lines with the selected one bold and on top, end labels, crosshair, tooltip ranking, arrow keys.
- [ ] Check with real season data at 375px and 1440px, with 4 and 12 managers.
- [ ] `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.
