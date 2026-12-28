# Pick-your-team Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Signed-out visitors open Courtline on "Who's your team?", see the site in that team's look, and make a real first pick that the guided demo carries on from.

**Architecture:** A visitor's team is a second display-hint cookie that `theme-client.ts` falls back to whenever the account has no team; the boot script reads it before paint. The landing page is a client view over two existing stores: that cookie (team) and `tutorial-store.ts` (draft). It renders the real `DraftBoard` and `LeagueProgressChart`.

**Tech Stack:** Next.js 16.5 (Cache Components), React 19, Tailwind v4 tokens, Vitest 4.1.

**Spec:** `docs/superpowers/specs/2026-12-28-landing-page-design.md`. Look: `wiremocks/landing/index.html`.

## Global Constraints

- Tokens only in components (`bg-ink-950`, `text-accent`, …); no raw hex outside `src/lib/themes/`. Under, Over, positive, negative never themed.
- Tunable numbers live in `src/config/`.
- `src/lib/` is pure (no React, `next/*`, `server-only`) and test-first. Theme data (`THEMES`) never reaches client bundles except as strings passed in props.
- No pattern behind text. `TeamTrim` classes never set `display`.
- No sideways page scroll at 375px or 1440px in any theme.
- Sign-in links only through `SignInLink`; demo links through `<Link>`.
- Copy is sentence case, plain words, no em dashes. Exact copy is given in the tasks.
- Demo folders (`src/lib/tutorial`, `src/components/tutorial`) never import server, database or `fetch`.
- Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Review Focus

1. A signed-out reading (`team: null`) arrives after the visitor chose a team: the look must stay. (Task 1)
2. An account that has a team is read while a visitor cookie exists: the account wins and the visitor cookie goes. (Task 1)
3. Saving "No team" on `/account`, or signing out, with a visitor cookie around: the visitor look must not come back. (Task 1)
4. Tapping the other side, or a side while rivals are still picking: exactly one fresh draft, no picks left from the old one. (Task 2)
5. Leaving and returning with the demo partway, in fades, or finished: the board and its button match the stored demo. (Task 2)

---

### Task 1: The visitor's team

**Files:**
- Modify: `src/config/theme.ts`, `src/lib/themes/boot.ts`, `src/components/theme/theme-client.ts`, `src/components/theme/ThemeSync.tsx`, `src/components/account/AccountSlot.tsx`, `src/components/theme/AccountThemeSync.tsx`, `src/components/theme/FavoriteTeamPanel.tsx`
- Test: `src/lib/themes/boot.test.ts`, `src/components/theme/theme-client.test.ts`

**Interfaces (produces):**
- `THEME.visitorCookie = "courtline_visitor_team"`, `THEME.visitorCookieDays = 30`
- In `theme-client.ts`: `chooseVisitorTeam(team: TeamId | null): void`, `getVisitorTeam(): TeamId | null`, `subscribeVisitorTeam(listener: () => void): () => void`, `dropVisitorTeam(): void`, `adoptVisitorTeam(): Promise<boolean>`
- `ThemeSync` takes `signedIn: boolean` beside `team` and `seenAt`

Rules:
- `show()` picks: the preview's team if previewing; otherwise the account's (`newest.team`, or the account cookie before any reading), and when that is null, the visitor's.
- `getVisitorTeam()` reads the cookie (known ids only). If a write didn't take because cookies are refused, it returns the value held in memory for this page load.
- `chooseVisitorTeam` writes the cookie (same attributes as `writeCookie`, share the code; `null` deletes it), calls `show()` synchronously, then notifies listeners. `dropVisitorTeam` is `chooseVisitorTeam(null)` that does nothing when there is no visitor team.
- `acceptReading` with a non-null team that it accepts drops the visitor team. With a null team it leaves it alone. `forgetTeam` drops it.
- `watchRestores`' `pageshow` handler also notifies visitor listeners.
- `adoptVisitorTeam()`: does nothing (false) without a visitor team or while a call is in flight, and at most one failed try per document. Sends `sendJson("/api/account/favorite-team", "PUT", { teamId }, { timeoutMs: THEME.saveTimeoutMs })`; on success calls `acceptReading({ team, seenAt })` from the response and returns true. On failure keeps the cookie and returns false.
- `ThemeSync`, in an effect: when `signedIn && team === null`, `adoptVisitorTeam().then((saved) => saved && router.refresh())`.
- `FavoriteTeamPanel.save`, on success: `dropVisitorTeam()` before `acceptReading(reading)`.
- `bootScript` tries the account cookie, then the visitor cookie. An unknown id in the first falls through to the second.

- [ ] **Step 1: Failing tests.** In `boot.test.ts`:

```ts
it.each([
  ["courtline_visitor_team=MIN", "MIN"],
  ["courtline_visitor_team=BOS; courtline_team=MIN", "MIN"],
  ["courtline_team=XXX; courtline_visitor_team=MIN", "MIN"],
])("falls back to the visitor's team: %s", (cookie, team) => {
  expect(run(cookie, bootScript(["MIN", "BOS"]))).toEqual({ "data-team": team });
});
```

In `theme-client.test.ts`, make the fake `document.cookie` keep several cookies by name (`cookie()` still returns the joined string, so existing assertions hold), and add `describe("visitor team")` with one test each for: shown at once and written with `Max-Age=2592000`; survives `acceptReading({ team: null })`; beaten and deleted by `acceptReading({ team: "MIN" })`; deleted by `forgetTeam`; not shown while previewing `null`; `chooseVisitorTeam(null)` returns to the default look; listeners notified after `data-team` has changed, and not after unsubscribing; an unknown id in the cookie reads as null; cookies refused (setter ignores writes) still shows and returns the team; `adoptVisitorTeam` success (stub `fetch`) sends one PUT for two simultaneous calls, shows the team, writes `courtline_team`, deletes the visitor cookie; `adoptVisitorTeam` failure (401) returns false, keeps the cookie, and a second call sends nothing.
- [ ] **Step 2:** `npx vitest run src/lib/themes/boot.test.ts src/components/theme/theme-client.test.ts`: the new tests fail.
- [ ] **Step 3:** Implement. Callers: `AccountSlot` and `AccountThemeSync` pass `signedIn={account !== null}`.
- [ ] **Step 4:** Same command passes; `npm run typecheck` and `npm run lint` pass.
- [ ] **Step 5:** Commit `feat: remember a signed-out visitor's team`.

### Task 2: Starting the demo from a call, and the season behind the chart

**Files:**
- Create: `src/lib/tutorial/opening.ts`, `src/lib/tutorial/opening.test.ts`, `src/lib/tutorial/showcase.ts`, `src/lib/tutorial/showcase.test.ts`, `src/config/landing.ts`
- Modify: `src/components/tutorial/tutorial-store.ts`, `src/components/draft/DraftBoard.tsx`, `src/components/draft/SideButton.tsx`

**Interfaces (produces):**
- `src/config/landing.ts`: `LANDING = { showcase: { firstDay: "2026-10-20", lastDay: "2027-04-11", minGames: 15, favorites: { m2: "LAL", m3: "CHI", m4: "BOS" }, opening: { teamId: "MIN", side: "OVER" } }, wipeMs: 620, assetWaitMs: 700 }`
- `openDemoDraft(ref: SideRef): League`: a fresh `buildTutorialLeague()` with the viewer's confirm for pick 1 applied through `applyTutorialCommand`; throws if refused.
- `rivalsDue(league: League): boolean`: the draft is live and the manager on the clock isn't `TUTORIAL_VIEWER_ID`.
- `type LandingDraft = { kind: "first" } | { kind: "rivals" | "yours"; pickNumber: number } | { kind: "drafted" } | { kind: "done" }` and `landingDraft(league: League): LandingDraft`: `first` with no picks; `rivals`/`yours` while live, by who is on the clock; `drafted` in fades; `done` when complete.
- `showcaseProgress(): { managers: Manager[]; points: ProgressPoint[] }`
- `tutorial-store.ts`: `restartTutorial(league: League): void`: bumps `generation` and stores the league with `INITIAL_SEASON_PROGRESS` in one write, so listeners never see an empty demo in between.
- `DraftBoard` gains optional `actions?: ReactNode`, passed to its `Panel`.
- `SideButton.tsx` exports its style map as `SIDE_BUTTON_STYLES` (rename `STYLES`).

`showcaseProgress` drafts with `openDemoDraft(LANDING.showcase.opening)`, `simulateAll(…, "draft")`, then every fade including the viewer's (`nextSimulatedFade(league, teams, "")` in a loop), plays `simulateSeason(teams, draftSeed(draft))`, spreads each team's 82 games evenly over `firstDay`–`lastDay` (game `i` on day `round(i * span / 81)`), and returns `leagueProgress(league, teamsAt(teams, season, 82), results).weekly` without the points before every team has played `minGames`.

- [ ] **Step 1: Failing tests.** `opening.test.ts`: every team and side opens (loop all 60) with `draft.picks` equal to that one pick by `m1` and `version` 2; `rivalsDue` is false on the empty league, true after the opening, and stepping `simulateStep(league, tutorialTeams(), "draft")` while `rivalsDue` stops at 7 picks with `currentPickNumber` 8 for all 60 openings; `landingDraft` for: empty, opened (`rivals`, 2), stopped (`yours`, 8), after `simulateAll` draft (`drafted`), after the viewer's fade and `simulateAll` fades (`done`); `restoreTutorial(snapshotOf(opened))` gives the same picks. `showcase.test.ts`: 4 managers; between 15 and 26 points; days strictly increasing, last is `lastDay`; every total finite; the last totals equal `computeStandings` `final` totals for the same league and teams (build them the same way through an exported helper `showcaseLeague()` returning `{ league, teams, results }`).
- [ ] **Step 2:** `npx vitest run src/lib/tutorial`: new tests fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Same command passes; typecheck and lint pass.
- [ ] **Step 5:** Commit `feat: start the demo draft from one call`.

### Task 3: The page

**Files:**
- Rename: `src/components/landing/Landing.tsx` → `src/components/landing/SignedInHome.tsx` (component `SignedInHome`)
- Create in `src/components/landing/`: `Landing.tsx` (server), `LandingView.tsx`, `TeamWall.tsx`, `TeamStage.tsx`, `SeasonSection.tsx`, `use-team-wipe.ts` (client)
- Modify: `src/app/page.tsx`, `src/app/home/page.tsx`, `src/components/theme/TeamTrim.tsx`, `src/components/overview/LeagueProgressPanel.tsx` (export `Legend`)

**Interfaces (consumes):** everything produced by Tasks 1 and 2.

Decisions:
- `HomeSwitch`: both routes render one `<Suspense>`: signed out → `<Landing />`; signed in → today's `TrimmedPage` + `<main>` + header + `LegacyNotice` + `SignedInHome` (`/` redirects to the latest league first). Fallbacks hold only the logo header: the landing's on `/`, the signed-in frame's on `/home`.
- `Landing` (server) reads the visitor cookie with `cookies()` (`teamFromCookie`-style known-id check) and passes `initialTeam`, so a returning visitor's team is in the HTML; plus `teams: LandingTeam[]` = `{ id, nbaId, color, city, name, prevWins, line, story }` ordered like `pickerTeams()`, the showcase points and managers, and `lineStyles(managers, favorites)`.
- `LandingView`: `team = useSyncExternalStore(subscribeVisitorTeam, getVisitorTeam, () => initialTeam)`. No other copy of it.
- `choose(team, origin)` in `use-team-wipe.ts`: waits at most `LANDING.assetWaitMs` for the title face (family from the tapped element's computed `--font-title`, `document.fonts.load`) and the stage chunk; then inside `document.startViewTransition(() => flushSync(apply))` calls `chooseVisitorTeam`, scrolls to the top and focuses the new heading (`tabIndex={-1}`, `preventScroll`); animates `clip-path: circle()` on `::view-transition-new(root)` from the tap point (the element's center for a keyboard click) over `LANDING.wipeMs`. Without support, or with reduced motion, it applies directly. A second choice during a wipe skips the running one.
- `TeamStage` (heading, story, call, board) is a `next/dynamic` chunk, asked for on mount. It reads the demo from `useSyncExternalStore(subscribeTutorial, …)`, shows `buildTutorialLeague()` when there is none, and runs `simulateStep` + `saveTutorial` every `TUTORIAL.pickIntervalMs` while `rivalsDue` and a call was made on this page or found stored.
- Tiles are `<button aria-pressed>` in a `<ul>`, labelled "{city} {name}": arrow keys on radios would switch the whole page at each press.
- `TeamTrim` gains placements `wall`, `strip` (artwork centered) and `hero` (left).

Copy (exact):
- h1 "Who's your team?"; lead "Courtline is a season-long NBA league. You and your friends draft the Over or Under on every team's win total, then sweat it for 82 games."
- Call "{city} won {prevWins} last season. This year's line is {line}. More wins than that, or fewer?"; buttons "UNDER {line}", "OVER {line}".
- Board: `first` "You have the first pick."; `rivals` "Pick {n} of 44"; `yours`/`drafted` link "Finish the draft" → `/l/demo/draft`; `done` link "See your season" → `/l/demo`.
- Strip "Try another team", "No team".
- Season: h2 "Every game moves the standings."; "A win in January helps whoever has that Over and hurts whoever has the Under. You also get one fade: name a rival's pick you think will miss, and collect if you're right."; caption "A simulated season, played by the demo league."
- Rows: "Start a league" / "2 to 12 people. Send one link, everybody claims a seat, and you draft live." (numbers from `LEAGUE_LIMITS`) / "Sign in with Google" (`next="/home"`); "30/30 Challenge" / "No league? One person, all 30 teams, one public leaderboard." / "See the leaderboard" → `/challenge/leaderboard`.
- Signed-in home, challenge panel: "Pick Over or Under on all 30 win totals and climb the leaderboard. No league needed."; button "Open the challenge".

- [ ] **Step 1:** Build it to the mockup.
- [ ] **Step 2:** `npm run typecheck && npm run lint && npm test` pass.
- [ ] **Step 3:** In the browser at 375 and 1440: default look, MIN, POR, MIA, NYK, UTA, PHI; keyboard only; reduced motion; the way through (team, call, finish the draft, demo resumes at step 3 in the team's look); back to `/` with the demo partway and finished; signed in with and without a league (`AUTH_DEV_LOGIN=1`), the visitor's team saved on sign-in.
- [ ] **Step 4:** Commit `feat: pick-your-team landing page`.

### Task 4: Conventions and final checks

- [ ] **Step 1:** Update `CLAUDE.md` (Home, visitor's team under themes, `LANDING` config, component folder) and the team themes spec's "signed out" goal.
- [ ] **Step 2:** `npm test && npm run lint && npm run typecheck && npm run build` pass.
- [ ] **Step 3:** Commit `docs: landing page conventions`.
