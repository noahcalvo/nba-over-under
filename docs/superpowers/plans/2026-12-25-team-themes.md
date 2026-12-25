# Favorite Team Themes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A signed-in user picks a favorite team, and Courtline wears that team's researched look on every page, readable everywhere.

**Architecture:** Every color is already a CSS custom property, so a theme is a block of property values under `[data-team="XXX"]`, generated from typed data in `src/lib/themes/` and checked by contrast tests. A cookie read by an inline script in `<head>` sets `data-team` on `<html>` before first paint; the account (`users.favorite_team`) is the truth and corrects the cookie when it streams in. Patterns, marks and fonts are only referenced from the matching team's rules, so browsers fetch only the active one.

**Tech Stack:** Next.js 16.5 (Cache Components), React 19, Tailwind v4, Better Auth 1.7, Drizzle, Vitest 4.

**Spec:** `docs/superpowers/specs/2026-12-25-team-themes-design.md`. Mockup with the starting palettes, patterns and stories: `wiremocks/team-themes/index.html` (`T` is the theme data, `A` the pattern generators).

## Global Constraints

- Follow `CLAUDE.md` and `AGENTS.md`. Read the relevant guide in `node_modules/next/dist/docs/` before using a Next API.
- With no team the app looks exactly as it does today, down to the computed colors.
- `over*`, `under*`, `positive`, `negative`, `over-ink`, `progress` and `seat-*` never change with a theme.
- Text contrast at least 4.5:1; shapes at least 3:1; `accent` at least 0.15 OKLab distance from Over (`#86f53c`), Under (`#9b6bff`) and negative (`#ff4d6d`). The default look is exempt from the distance rule.
- Patterns are original SVGs, at most 6 KB gzipped each, never behind text or controls.
- A visitor with no team downloads at most 10 KB more (gzipped) per page load, and no pattern, mark or theme font.
- Never imitate the Grizzlies' Vancouver trim or the Thunder's Native heritage uniforms.
- Hex values live only in `src/app/globals.css` and `src/lib/themes/`.
- No sideways page scroll at 375px or 1440px. Page shells stay prerendered. No page gains a database query.
- Work stays on branch `claude/favorite-team-theming-7c66f6`; nothing is pushed or merged without the user. Commit messages end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- Browser checks run on `npm run dev` with `RECORD_SOURCE=static LINE_SOURCE=static AUTH_DEV_LOGIN=1`. There is no local Postgres, so `npm start` can serve only pages that need no data (`/sign-in`, `/challenge/how-it-works`): give it a placeholder `DATABASE_URL` and `LINK_SECRET`. Never touch production.
- After each task: `npm test && npm run lint && npm run typecheck`. If `typecheck` fails on files named `* 2.*` in `.next`, delete those iCloud copies and rerun.

## Review Focus

1. Saving a team, then pressing Back to a page Next kept mounted with the old account data: the new team stays (Task 5).
2. A cookie with an unknown or hostile value, or cookies blocked: the default look, no error (Task 3).
3. The session expires or the network fails while saving: a message, and the preview stays to retry (Task 6).
4. The NBA logo host is down or blocked: the ball comes back, never an empty space (Task 5).
5. A 32-character league name in the widest title font on a 375px phone: it wraps, nothing is cut off (Tasks 7–11).

## File Structure

| File | Responsibility |
|---|---|
| `src/config/theme.ts` | `THEME`: cookie name and lifetime, contrast and distance thresholds |
| `src/lib/themes/types.ts` | `TeamTheme`, `ThemeTokens` |
| `src/lib/themes/color.ts` | hex mixing, compositing, WCAG contrast, OKLab distance |
| `src/lib/themes/themes.ts` | the theme data, one entry per team |
| `src/lib/themes/tokens.ts` | theme → token values; default tokens read by tests |
| `src/lib/themes/rules.ts` | the contrast rules as data-returning checks |
| `src/lib/themes/css.ts` | themes → CSS text |
| `src/lib/themes/boot.ts` | the inline script's text |
| `src/lib/themes/sync.ts` | which account value wins |
| `src/app/themes.css` | generated from `css.ts`, committed |
| `public/themes/patterns/{TEAM}.svg` | the pattern art |
| `src/app/theme-fonts.ts` | `next/font` title faces |
| `src/components/theme/` | `TeamTrim`, `TopTrim`, `ThemeSync`, `theme-client.ts`, `FavoriteTeamPanel` |

---

### Task 1: Split the color roles

No visible change. Components stop using one color for several meanings.

**Files:**
- Modify: `src/app/globals.css`, `src/components/ui/{Badge,Button,SegmentedControl,Switch}.tsx`, `src/components/draft/{SideButton,FadePicker,DraftBoard}.tsx`, `src/components/challenge/{TeamPickCard,SavePanel,Leaderboard,ChallengeNav,BoardFilters,EntryResults}.tsx`, `src/components/nba/{DateStrip,LinkTabs,NbaNav,LeagueInterestCard,ChallengeInterestCard,YourStakes}.tsx`, `src/components/shell/{SidebarNav,GlobalNav}.tsx`, `src/components/access/LinkClaimForm.tsx`, `src/components/overview/{PicksList,SeasonAwardsPanel,StandingsPanel}.tsx`, `src/lib/{fade-status,team-detail}.ts` and their tests, plus every title listed in step 5

**Interfaces:**
- Produces: tokens `brand`, `brand-strong`, `brand-ink`, `over-ink`, `thumb`, `highlight`, `highlight-soft`; utility class `font-title`; `BadgeTone` gains `"positive"`; `StatusTone = "positive" | "danger" | "neutral"`

- [ ] **Step 1: Change the expectations first.** In `src/lib/fade-status.test.ts` and `src/lib/team-detail.test.ts`, every `tone: "accent"` becomes `tone: "positive"`. Run `npx vitest run src/lib/fade-status.test.ts src/lib/team-detail.test.ts`; expect failures.
- [ ] **Step 2: Add tokens** to `@theme` in `globals.css`, and remove `accent-strong` and `accent-ink` once nothing uses them:

```css
--color-brand: #86f53c;
--color-brand-strong: #a4ff5c;
--color-brand-ink: #0b1a05;
--color-over-ink: #0b1a05;
--color-thumb: #f2f6fc;
--color-highlight: color-mix(in oklab, var(--color-accent) 10%, transparent);
--color-highlight-soft: color-mix(in oklab, var(--color-accent) 5%, transparent);
```

- [ ] **Step 3: Move the uses.** `bg-accent text-accent-ink` (and `hover:bg-accent-strong`) → `brand` equivalents in Button, SegmentedControl, DateStrip, LinkTabs, SavePanel. DateStrip's selected border → `border-brand`. `bg-over text-accent-ink` → `bg-over text-over-ink` in SideButton and TeamPickCard. `bg-accent/10` → `bg-highlight`, `bg-accent/5` → `bg-highlight-soft`. The `bg-accent/15` pill in DraftOrderPanel, switch tracks, progress bars and dots stay on `accent`. The switch thumb is `bg-thumb` when on, `bg-fog-50` when off.
- [ ] **Step 4: Badge tones.** `positive: "border-positive/60 bg-positive/10 text-positive"`. Results move to it: `PicksList` Correct, `SeasonAwardsPanel` best pick, `EntryResults` good, everything in `fade-status.ts` and `team-detail.ts`. "You", "Live", "Locked", "Fades", "Unsaved", "Your entry" and the final-basis badges stay `accent`.
- [ ] **Step 5: Title class.** Add to `globals.css`:

```css
@utility font-title {
  font-family: var(--font-title, var(--font-barlow-condensed)), var(--font-barlow-condensed), var(--font-barlow), ui-sans-serif, sans-serif;
  font-style: var(--title-style, normal);
  font-size-adjust: var(--title-size-adjust, none);
  font-synthesis-weight: none;
  overflow-wrap: anywhere;
}
```

Replace `font-display` with `font-title` on every `h1`, `h2` and `h3` that `grep -rnE '<h[1-3][^>]*font-display' src` lists, except `TeamPickCard`'s `h3`.
- [ ] **Step 6: Verify.** The two test files pass; `grep -rnE 'accent-(ink|strong)|accent/(5|10)\b' src` prints nothing. `npm run build` passes. In dev, compare computed colors of a primary button, a highlighted standings row and a Correct badge on `/l/demo` with `main`: identical.
- [ ] **Step 7: Commit** `refactor: split highlight, button and meaning colors`.

### Task 2: Theme data, color math and contrast rules

**Files:**
- Create: `src/config/theme.ts`, `src/lib/themes/{types,color,themes,tokens,rules}.ts`, `src/lib/themes/{color,rules}.test.ts`

**Interfaces:**
- Produces:

```ts
interface TeamTheme {
  teamId: TeamId;
  story: string;                  // one sentence, shown in the picker
  base: string; tint: string;     // hex; the ink ramp mixes base toward tint
  accent: string;                 // highlight text, icons, focus
  brand: string; brandStrong: string; brandInk: string;
  highlight: number; highlightSoft: number;  // accent alpha, 0–0.1
  title: { italic: boolean; sizeAdjust: number | null };
}
type ThemeTokens = Readonly<Record<ThemeToken, string>>;  // keys: ink-950 … link, thumb; highlights as rgb(r g b / a)
const THEMES: Readonly<Record<TeamId, TeamTheme>>;         // themes.ts
function themeTokens(theme: TeamTheme): ThemeTokens;
function contrast(a: string, b: string): number;
function over(top: string, alpha: number, below: string): string;  // sRGB compositing
function okLabDistance(a: string, b: string): number;
interface RuleFailure { rule: "text" | "button" | "shape" | "distinct"; pair: string; value: number }
function themeFailures(tokens: ThemeTokens, options?: { distinct?: boolean }): RuleFailure[];
```

- Ramp: 950, 900, 850, 800, 700, 600 = `mix(base, tint, 0 | .05 | .09 | .14 | .23 | .36)`. Text: `fog-50 = mix(#ffffff, tint, .05)`, `fog-300 = mix(#c8cfda, tint, .12)`, `fog-400 = mix(#a3adbd, tint, .12)`. `link = accent`, `thumb = ink-950`.
- `THEME = { cookie: "courtline_team", cookieDays: 365, minText: 4.5, minShape: 3, minDistance: 0.15 }`.

- [ ] **Step 1: Failing color tests:** `contrast("#ffffff", "#000000")` is 21; `contrast("#86f53c", "#0d1a2e")` ≈ 12.57; `over("#ffffff", 0.5, "#000000")` is `#808080`; `okLabDistance("#ffd84a", "#86f53c")` ≈ 0.16.
- [ ] **Step 2: Failing rule tests:**
  - text rule: every text token (`fog-50/300/400`, `accent`, `link`, over, under, positive, negative) on `ink-950/900/850/800`, on `highlight` and `highlight-soft` over `ink-950/900/850`, and `accent` on accent at 15% over `ink-850`; all at least `minText`
  - `it.each(Object.values(THEMES))("%s meets every rule")` expects `themeFailures(themeTokens(theme))` to equal `[]`
  - the default look: parse token values from `src/app/globals.css`, run with `distinct: false`, and assert the exact list of failing pairs (it includes Under 3.95 and negative 4.34 on `highlight` over `ink-850`), so a new failure or a silent fix both show up
  - a deliberately bad theme (`accent: "#9b6bff"`) reports a `distinct` failure
- [ ] **Step 3: Implement**, with `MIN` as the only theme, from the mockup's row: base `#060809`, tint `#4f7f8c`, brand `#236fd6`, ink `#ffffff`, accent `#a5dcff`. Lower the highlight strengths until the rules pass; an active row also has a border or bar, so a faint tint is enough.
- [ ] **Step 4:** `npx vitest run src/lib/themes` passes. **Commit** `feat: theme data and contrast rules`.

### Task 3: Theme CSS, title font and first paint

**Files:**
- Create: `src/lib/themes/{css,boot}.ts` and tests, `src/app/themes.css` (generated), `public/themes/patterns/MIN.svg`, `src/app/theme-fonts.ts`
- Modify: `src/app/layout.tsx`, `src/app/globals.css` (import `themes.css`), `next.config.ts`, `package.json`

**Interfaces:**
- Consumes: `THEMES`, `themeTokens`, `THEME`
- Produces: `themesCss(themes: readonly TeamTheme[]): string`; `bootScript(teamIds: readonly TeamId[]): string`; `THEME_FONTS: Readonly<Record<TeamId, string>>` (each face's `style.fontFamily`); classes `team-trim`, `team-mark`, `team-ball`; `npm run themes:build`

- [ ] **Step 1: Failing CSS test.** `expect(themesCss(all)).toMatchFileSnapshot("../../app/themes.css")`, and unit assertions for one theme's block. `themes:build` is `vitest run src/lib/themes/css.test.ts -u`. The file starts with a "generated, run npm run themes:build" comment. Per team it holds:

```css
[data-team="MIN"] {
  --color-ink-950: …; /* every themed token */
  --title-style: normal; --title-size-adjust: none;
  --team-pattern: url("/themes/patterns/MIN.svg");
  --team-mark: url("https://cdn.nba.com/logos/nba/1610612750/primary/D/logo.svg");
}
```

`.team-trim` and `.team-mark` read those properties as their `background-image`. They must be custom properties, not per-team selectors on the bands: a picker tile sets its own `data-team` inside a themed page, and only inheritance picks the nearest one. The paths are absolute because a relative URL in a custom property is ambiguous. `next.config.ts` serves `/themes/:path*` with `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`.

The file also holds `[data-team="none"]` with the default token values and `--team-pattern: none` (for the picker's "No team" tile), and shared rules: `.team-trim` and `.team-mark` hidden unless a team is set; `.team-ball` hidden when a team is set and `html` lacks `data-mark="failed"`; `.team-trim` hidden under `prefers-contrast: more` and `forced-colors: active`; `html[data-team] a.text-link:not(.nav-link)` underlined with a 3px offset.
- [ ] **Step 2: Failing boot tests**, running the script with a fake `document`: `courtline_team=MIN` sets `data-team="MIN"`; each of `courtline_team=XXX`, `=min`, `=%3Cscript%3E`, `=none`, an empty string, and a `cookie` getter that throws sets nothing and doesn't throw; `other=1; courtline_team=MIN` works.
- [ ] **Step 3: Implement.** In the root layout: `suppressHydrationWarning` on `<html>`, the script in `<head>` (see the "Themes" section of `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`), and one `<style>` mapping `[data-team="X"]{--font-title:…}` from `THEME_FONTS`. Fonts use `next/font/google` with `preload: false`, `display: "swap"`. Export the pattern SVG from the mockup's `trees` generator, with `width`, `height` and `viewBox`. Add `nav-link` to the league switcher's `text-link` item.
- [ ] **Step 4: Verify in a production build** on `/sign-in` and `/challenge/how-it-works` (see Global Constraints), and in dev on `/l/demo`: with `document.cookie="courtline_team=MIN; path=/"` a reload is themed on the first frame, titles use Germania One, the console has no hydration warning, and the network shows one theme font. Without the cookie, no theme font or pattern is requested.
- [ ] **Step 5: Commit** `feat: theme the page before first paint`.

### Task 4: Trim and team mark

**Files:**
- Create: `src/components/theme/TeamTrim.tsx`, `src/components/theme/TopTrim.tsx`
- Modify: `src/components/shell/{AppShell,Logo}.tsx`, `src/components/challenge/ChallengeShell.tsx`, `src/components/nba/NbaShell.tsx`, `src/app/{page,not-found}.tsx`, `src/app/{home,account,sign-in}/page.tsx`, `src/app/i/[token]/page.tsx`

**Interfaces:**
- Produces: `TeamTrim({ placement }: { placement: "top" | "sidebar" | "page" | "tile" })`, a decorative `aria-hidden` div; `TopTrim()`, a client component for `AppShell` that renders nothing when `useSelectedLayoutSegment()` is `"draft"`

- [ ] **Step 1: Build the bands.** Top: 72px from `lg`, 40px below, full width of the main column, first thing in `main`, cancelling its padding. Sidebar: 112px, full width, directly above the account control, shrinking to nothing when the sidebar is short. Page: the top band's sizes, across the viewport. Patterns repeat sideways and sit on the band's bottom edge.
- [ ] **Step 2: Logo.** The ball gets `team-ball`; a sibling `team-mark` span of the same size shows the mark, contained and centered. The link's accessible name stays "Courtline home".
- [ ] **Step 3: Verify** with the MIN cookie at 375px and 1440px on `/l/demo`, `/l/demo/draft`, `/challenge`, `/nba`, `/home`, `/sign-in`: bands where the spec puts them, none at the top of the draft room, no overlap with text, no sideways scroll, and the demo tour's highlight still lines up. At 1440×500 the sidebar's links and account control all remain reachable. Without the cookie, pages match `main`, with no gap.
- [ ] **Step 4: Commit** `feat: team trim and mark in every shell`.

### Task 5: Save the team and keep pages in sync

**Files:**
- Create: `drizzle/0008_favorite_team.sql` (generated), `src/app/api/account/favorite-team/route.ts`, `src/lib/themes/sync.ts` and test, `src/components/theme/{ThemeSync.tsx,theme-client.ts}`
- Modify: `src/db/{schema,accounts}.ts`, `src/db/accounts.test.ts`, `src/server/{auth,account}.ts`, `src/components/account/{AccountSlot,AccountMenu}.tsx`, `scripts/smoke.sh`

**Interfaces:**
- Produces:

```ts
setFavoriteTeam(db: Db, userId: string, teamId: TeamId | null): Promise<void>        // src/db/accounts.ts
interface Account { …; favoriteTeam: TeamId | null }                                  // unknown stored ids read as null
PUT /api/account/favorite-team  { teamId } → 200 { favoriteTeam, seenAt }             // seenAt: server ms, taken after the write
interface ThemeReading { team: TeamId | null; seenAt: number }
newerReading(current: ThemeReading | null, incoming: ThemeReading): ThemeReading      // sync.ts; ties go to incoming
acceptReading(reading: ThemeReading): void                                            // theme-client.ts: remember, write cookie, show unless previewing
previewTeam(team: TeamId | null): void;  endPreview(): void
```

- [ ] **Step 1: Failing tests.** `accounts.test.ts`: set, change and clear a user's team, leaving another user's alone. `sync.test.ts`: a reading older than the current one loses, so an old page can't undo a save; a newer one wins; the first always wins; a null team (signed out) that is newer wins.
- [ ] **Step 2: Database.** `favoriteTeam: text("favorite_team")` on `users`; `npm run db:generate -- --name favorite_team`. In `auth.ts`: `user: { modelName: "users", additionalFields: { favoriteTeam: { type: "string", required: false, input: false } } }`.
- [ ] **Step 3: Endpoint**, in the order of `src/app/api/account/legacy/route.ts`: same origin, account, then `teamId` must be `null` or in `TEAM_IDS`, else `unknown_team`.
- [ ] **Step 4: Sync.** `AccountSlot` takes `seenAt = Date.now()` just before `getAccount()` and renders `<ThemeSync>` beside the menu, signed in or out; it calls `acceptReading` in a layout effect. `theme-client.ts` holds the newest reading in module memory, sets or removes `data-team`, swaps a `<link rel="icon" data-team-icon>`, and probes the mark with an `Image`, setting `data-mark="failed"` on error. The cookie is `path=/; SameSite=Lax`, `Secure` on HTTPS, deleted for no team. On `pageshow` with `persisted`, reapply from the cookie. Sign-out clears the cookie and ends with a full reload in place of `router.refresh()`, so no hidden page survives it.
- [ ] **Step 5: Smoke script.** Add to `scripts/smoke.sh`: signed-out PUT → 401; signed-in PUT `MIN` → 200; `XXX` → 400; and `POST /api/auth/update-user` with `favoriteTeam: "BOS"` leaves `MIN` in place.
- [ ] **Step 6: Verify in a browser** (`AUTH_DEV_LOGIN=1`): save by `fetch`, open two pages, go Back: still themed. Sign out: default at once, and Back stays default. Delete the cookie while signed in: one switch, then correct. Block `cdn.nba.com`: the ball shows.
- [ ] **Step 7: Commit** `feat: favorite team on the account`.

### Task 6: The picker

**Files:**
- Create: `src/components/theme/FavoriteTeamPanel.tsx`, `src/lib/themes/picker.ts` and test
- Modify: `src/app/account/page.tsx`, `src/components/account/AccountMenu.tsx`

**Interfaces:**
- Consumes: `previewTeam`, `endPreview`, `acceptReading`, the PUT endpoint, `TeamTrim placement="tile"`
- Produces: `pickerTeams(): { teamId, city, name, story }[]`, themed teams only, sorted by city then name

- [ ] **Step 1: Failing test** for `pickerTeams()`: order starts with Atlanta, only teams in `THEMES` appear, every story is one non-empty sentence.
- [ ] **Step 2: Build the panel** (id `favorite-team`), a `fieldset` of native radios styled as tiles: "No team" first, then the teams. Each tile sets `data-team` on itself, so it shows its own colors and pattern, with the city and name in the normal font. Choosing one previews it; a bar that stays in view shows the story, **Save** and **Cancel**, only while the choice differs from the saved team. Saving disables the buttons, then calls `acceptReading` with the response. A failure shows the server's message, or "Couldn't save. Check your connection and try again.", in an `Alert` and keeps the preview. `sign_in_required` adds a `SignInLink` back to `/account`. A layout-effect cleanup calls `endPreview()`, which covers leaving and hidden pages.
- [ ] **Step 3: Account menu:** a "Favorite team" link to `/account#favorite-team`, above Sign out, in every placement.
- [ ] **Step 4: Verify** by keyboard (arrows move, Tab leaves the group) and at 375px: preview, cancel, save, reload; leave mid-preview and come back to the saved look; stop the server and save, see the message and the preview.
- [ ] **Step 5: Commit** `feat: pick a favorite team on the account page`.

### Tasks 7–11: The other 29 themes

One task per batch, in this order:

| Task | Teams | To confirm |
|---|---|---|
| 7 | ATL, BOS, BKN, CHA, CHI, CLE | BKN subway lettering, CHA honeycomb |
| 8 | DAL, DEN, DET, GSW, HOU, IND | |
| 9 | LAC, LAL, MEM, MIA, MIL, NOP | LAL Forum arches, MEM Beale Street, NOP French Quarter |
| 10 | NYK, OKC, ORL, PHI, PHX, POR | PHI Caslon and the Declaration |
| 11 | SAC, SAS, TOR, UTA, WAS | |

**Files, each batch:** add to `src/lib/themes/themes.ts`, `src/app/theme-fonts.ts`, `public/themes/patterns/`; regenerate `src/app/themes.css`

- [ ] **Step 1: Confirm the marked facts** with a web search. Found: keep the claim and note the source URL in a comment beside the theme. Not found: reword the story so it doesn't claim it.
- [ ] **Step 2: Add the themes** from the mockup's `T` rows, with the fonts in the spec's table. Run the rule tests and tune until they pass, keeping the hue. Prefer a weaker highlight, then a darker base, then a lighter accent.
- [ ] **Step 3: Draw the patterns** from the mockup's `A` generators as clean SVG files. They must tile sideways without a visible seam (the mockup's Pacers, Bucks, Nuggets and Jazz tiles have one) and read at 40px and 72px tall. Flag any that looks weak instead of shipping it.
- [ ] **Step 4: Tune titles.** At 375px, "Portland Trail Blazers" and the 32-character name "Northwest Division Champions '27" wrap without being cut off or scrolling; set `sizeAdjust` for wide faces.
- [ ] **Step 5: Look at each theme** on `/l/demo` and `/account` at 375px and 1440px, saving screenshots to the scratchpad for the controller. Check the mark at 28px and enlarge it where it is hard to read.
- [ ] **Step 6: Commit** `feat: themes for <teams>`.

Task 11 also adds the test that `THEMES` has exactly the 30 ids in `TEAM_IDS`, and that every pattern file is at most 6 KB gzipped and contains no `<script`, `<image` or external URL.

### Task 12: Whole-app checks and conventions

**Files:**
- Modify: `CLAUDE.md`; fixes wherever checks find problems

- [ ] **Step 1: Page sweep** in dev, 375px and 1440px, with BKN (white), BOS (green), CHI (red), SAC (purple), MIA (script font) and no team: overview, rosters, team page, draft room, settings, join, challenge board, leaderboard, entry, how it works, NBA schedule, game page, home, account, sign-in, invite, not-found. In the page, measure `scrollWidth <= innerWidth` and the contrast of every visible text node against its real background; investigate anything under 4.5.
- [ ] **Step 2: Costs.** Build this branch and `main` (in a temporary worktree) and compare the gzipped prerendered HTML plus linked CSS of `/l/[leagueId]` and `/home`: at most 10 KB more. If over, move the fonts' CSS to `next/font/local` with Latin-only files, asking the user before downloading any.
- [ ] **Step 3: Behavior.** Repeat the Review Focus list by hand, plus `prefers-contrast: more`.
- [ ] **Step 4: `CLAUDE.md`.** Add the color roles and "never themed" list, theme files and `npm run themes:build`, the cookie, sync rule and endpoint, and how to add or change a theme.
- [ ] **Step 5:** `npm test && npm run lint && npm run typecheck && npm run build` all pass. **Commit** `docs: team theme conventions`.

## Who does what

The controller reviews every task against the spec before the next one starts. Suggested models: haiku for Task 1; sonnet for Tasks 2–12. The controller looks at every pattern's screenshots itself. Tasks run in order, since each batch edits the same theme files.
