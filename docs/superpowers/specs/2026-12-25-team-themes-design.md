# Favorite team themes: design

Mockup: `wiremocks/team-themes/index.html` (first pass of all 30, "Trim" mode). It shows the intended look; where it and
this document differ, this document wins.

## Intent

A signed-in user sets a favorite team on their account, and Courtline takes on that team's look: background, color
scheme, pattern, title lettering and icons. The user's words: "timberwolves could use the green trees on black background
pattern for something. So some research for each team on patterns, alt color schemes and logos, fonts, etc so each team
implementation is thoughtful". A fan should recognize something specific about their franchise, not just its colors.

## Goals

- One favorite team per account, or none. It follows the account to every device.
- All 30 teams, each with its own researched idea: palette, pattern, title font and mark (table below).
- Every page is themed, for that viewer only.
- Text stays readable in every theme. This is enforced by tests, not by eye.
- No flash of the default look on a normal page load.
- With no favorite team, or signed out with no team chosen, Courtline looks exactly as it does today. (Changed by the
  landing page, `2026-12-28-landing-page-design.md`: a signed-out visitor can choose a team there.)

## Non-goals

- Light themes, custom colors, several favorite teams, or a choice of variants per team.
- Showing a user's favorite team to anyone else.
- Any effect on picks, scores, notifications or which games are shown.
- Theming link previews (`opengraph-image`), the home-screen icon (`apple-icon.png`) or emails.
- Throwback logos. The NBA's logo server has only the current marks.

## Anti-goals (a failure even if it technically works)

- A theme that is only a color swap.
- A color that already means something (Over, Under, plus, minus) being used as a team highlight, so a page misreads.
- A pattern behind text, or one that pushes the draft controls down the page.
- Everyone downloading 30 teams' art and fonts.

## Approaches considered

How the pattern is used:

1. **Jersey-style trim (chosen by the user).** Full color, in bands of its own, never behind text.
2. Whole background. More immersive, but it has to be faded until many teams look alike.

How a theme is made:

1. **Hand-tuned theme data for each team, checked by tests (chosen).** More work per team, and the only way to get the
   thoughtful result asked for.
2. Generated from each team's stored color. Cheap, but generic; rejected. None of the 30 stored colors reaches 4.5:1 as
   text on our panels, either.

How the page learns the theme:

1. **A small cookie read before first paint (chosen).** The page shells are prerendered and don't know the viewer. This
   is the pattern in Next's own guide, `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`.
2. Rendering it from the session on the server. The shell paints before the session is read, so every load would flash,
   or the shells would stop being prerendered.

## Decided with the user

1. The theme belongs to the signed-in account and covers background, color scheme and icons, with contrast kept.
2. Each team is individually researched, including patterns, alternate color schemes, logos and fonts.
3. The Timberwolves use green trees on black.
4. Patterns are used as jersey-style trim.

Everything else below is my call, for the user to correct when reading.

## The look

### Color roles

Components already use color tokens (`src/app/globals.css`). A theme sets values for these roles:

| Role | Used for | Themed |
|---|---|---|
| `ink-950` … `ink-600` | page, panels, borders | yes, tinted toward the team |
| `fog-50`, `fog-300`, `fog-400` | text | yes, slightly tinted |
| `accent` | highlighted text, icons, active navigation, focus outlines, selected borders, switches, progress bars, dots | yes |
| `brand`, `brand-strong` (hover), `brand-ink` (new) | filled controls that carry a label: primary buttons, the selected segment, date and tab | yes |
| `highlight`, `highlight-soft` (new) | the translucent tint of a highlighted row, card or badge, today `accent` at 10% (15% in one place) and 5% | yes, each theme sets its own strength |
| `link` | links and page subtitles | yes, equal to `accent` |
| `over*`, `under*`, `positive`, `negative` | meaning, including good and bad status badges | **never** |
| `over-ink` (new) | text on a filled Over button, today borrowed from `accent-ink` | **never** |
| `progress`, `seat-*` | charts, manager avatars | no |

`brand` and `accent` are separate because true team colors are mostly too dark to read as text (Cavaliers wine is 1.8:1 on
a panel), but make good buttons. Anything that must be seen without a label uses `accent`.

Two existing uses have to move before anything is themed, or meaning would change color with the team:

- `Badge tone="accent"` does two jobs. Where it means a good result (Correct, Hit, On track, clinched, points earned, good
  challenge results, Best Pick) it moves to a new `positive` tone. Where it means "you" or "current" (You, Live, Locked,
  Fades, Unsaved, Your entry, Final) it stays on `accent`.
- Text on a filled Over button moves from `accent-ink` to `over-ink`.

An "on" switch keeps a thumb that stands out from its track in every theme, including the near-white ones.

**Links.** Seven teams (Nets, Trail Blazers, Bucks, Spurs, Kings, Raptors, Wizards) have a highlight close to white, so
color alone wouldn't show a link. With any team theme on, links inside text and panels are underlined. Navigation and
buttons are not. The default look keeps its links as they are.

In the default look the new roles hold today's exact values (`brand` = today's `accent`, and so on), so nothing changes.

### Trim

A decorative band of the team's pattern, in full color, never behind text or controls:

- From `lg`: across the top of the page's main column, and at the foot of the sidebar, above the account control. The
  sidebar band gives way when the sidebar has no spare height.
- Below `lg`: one shallower band under the top bar. It scrolls away with the page.
- Pages with no shell (home, account, sign-in, invite links, not-found): one band across the top.
- Draft room: no top band at any size, because vertical space matters there. The sidebar band stays.
- Hidden from assistive technology, and not shown when the system asks for more contrast (`prefers-contrast: more`) or
  forced colors.
- No band in the default look, and no empty gap where it would be.

Patterns are original SVG drawings made for this project. They are inspired by uniforms and places, and never trace a
team's artwork.

### Title fonts

Each team's font applies to page titles and panel titles only (`h1`, `h2` and equivalents). Numbers, tables, buttons,
badges and body text keep Barlow and Barlow Condensed, so columns stay aligned. All are open-licensed Google fonts,
self-hosted through `next/font`, and only the viewer's own team's font is downloaded on ordinary pages. The longest
real titles ("Portland Trail Blazers", a 32-character league name) must not be cut off or scroll the page sideways at
375px, so wide faces get a smaller size.

### Icons

- The ball in the Courtline logo becomes the team's simpler mark, from the logo host already in use
  (`https://cdn.nba.com/logos/nba/{nbaId}/primary/D/logo.svg`). The word COURTLINE stays
  wherever it shows today; on phones the top bar already shows the ball alone, so there the mark stands alone. If the mark
  can't load, the ball stays.
- For the Celtics, Hornets, Lakers and Knicks the "simpler" mark is the same as the full logo, and the Pistons and Kings
  marks contain lettering. Stage 4 checks every mark at the 28px phone size and enlarges it slightly where needed.
- The browser tab icon becomes the same mark where the browser supports it.
- Interface icons keep their shapes and take the highlight color.
- The marks are trademarks. The existing rule in `CLAUDE.md` (licensing check before any public launch) covers this use,
  and the check should mention that a team mark now stands in for the app's own logo, alone on phones.

### Contrast rules (automated, for the default look and all 30 themes)

1. `fog-50`, `fog-300`, `fog-400`, `accent`, `link`, Over, Under, positive and negative text: at least 4.5:1 on
   `ink-950`, `ink-900`, `ink-850` and `ink-800`, and on those surfaces with each highlight tint laid over them, for the
   combinations the app really shows.
2. `brand-ink` on `brand` and on `brand-strong`: at least 4.5:1.
3. `accent` and `progress` as shapes: at least 3:1 on the same surfaces.
4. `accent` must differ clearly from Over, Under and negative: OKLab distance of at least 0.15. (The closest in the first
   pass is Rockets yellow to Over, at 0.16.) The default look is exempt: its accent is the Over lime by design.
5. Where components layer a translucent color over a surface, the test uses the resulting color.

The first pass meets rule 1 on plain panels, but with a 10% tint on `ink-850` Under text fails in all 30 themes (3.8 to
4.4) and negative text in about a third; in the Pistons theme Under is also 4.43 on `ink-800`. Themes fix this with a
weaker tint plus a visible border, or a darker panel.

The default look has the same weakness today (Under 3.95, negative 4.34 on a highlighted row). Its exact exceptions are
recorded in the test. Fixing them would change today's look, so it is left out of this work.

## The 30 themes

Fonts and palettes start from the mockup's data and may be tuned to meet the rules. "To confirm" marks a detail that came
from general knowledge, not from a source found in research: confirm it, or reword the caption so that it makes no claim.

| Team | Idea | Pattern | Highlight | Title font | To confirm |
|---|---|---|---|---|---|
| ATL | Torch red, yellow and black | layered feathers (2015 shorts) | yellow | Righteous | |
| BOS | The parquet, on deep green | parquet blocks in maple | maple gold | Rokkitt | |
| BKN | Black and white | herringbone (2022–23 uniform) | white | Archivo Narrow | subway-sign lettering |
| CHA | 1988 teal and purple | pinstripes over honeycomb | teal | Josefin Sans | honeycomb |
| CHI | 90s black alternate | red pinstripes, joined with the diamond of the classic home and road shorts | pale red | Squada One | |
| CLE | 1970 wine and gold | crossed rapiers (sword "C") | gold | Cinzel | |
| DAL | 1980s "M hat" | green Stetsons, western stitching | sky blue | Bevan | |
| DEN | 1981–93 skyline | rainbow bands, city, mountains | gold | Russo One | |
| DET | 1996–2001 teal | hot-rod flames | teal | Teko | |
| GSW | "The City" | suspension bridge cables | gold | Lilita One | |
| HOU | Red and Championship Yellow | rockets and stars | yellow | Exo 2 italic | |
| IND | Florence Griffith Joyner's 1989 design | stripes widening to a wedge | gold | Racing Sans One | |
| LAC | 2024 nautical identity | signal flags reading L, A, C | pacific blue | Lobster | |
| LAL | "Forum blue" purple and gold | arches with Minneapolis stars | gold | Barlow Condensed italic | arches as the Forum's |
| MEM | Music editions | record grooves | light blue | Fjalla One | Beale Street link |
| MIA | Vice | neon sunset, palms | blue gale | Pacifico | |
| MIL | 1977–93 "Irish Rainbow" | slanted bars in graded greens with a cream middle | cream | Grenze | |
| MIN | Garnett-era black alternate | green pines on black | ice blue | Germania One | |
| NOP | New Orleans ironwork | wrought-iron scrolls | gold | Playfair Display | French Quarter wording |
| NYK | Subway | station mosaic (1995 token logo) | orange | Passion One | |
| OKC | Oklahoma sunset | sunset stripes split by a bolt | sky blue | Big Shoulders | |
| ORL | 1989 originals | pinstripes and stars | light blue | Fugaz One | |
| PHI | 1776 | ring of 13 stars | powder blue | Libre Caslon Text | Caslon and the Declaration |
| PHX | 1992 sunburst | sun rays | orange | Kanit italic | |
| POR | Dr. Jack Ramsay's jackets | red and black plaid | bone | Fredoka | |
| SAC | 90s checkerboard | checkered-flag strip between a black half and a purple half | silver | Khand | |
| SAS | Silver and black, Fiesta | turquoise, pink, orange stripes | silver | Wellfleet | |
| TOR | 1995 purple | claw-slashed pinstripes | silver | Bangers | |
| UTA | 1996–2004 mountains | snow-capped purple range | sky blue | Poller One | |
| WAS | The Bullets | stacked red stripes, stars | pale blue | Saira Condensed | |

The Grizzlies' Vancouver-era trim is deliberately not used or imitated: it draws on First Nations art. The same goes for
the Thunder's Native heritage uniforms.

Each theme has a one-sentence story, shown in the picker.

## Choosing a team

- A "Favorite team" panel on `/account`, with a "Favorite team" link in the account menu.
- 30 tiles in alphabetical order by city, each showing the team's pattern, name and colors, plus "No team" (the Courtline
  look). Tiles use the normal font; the selected team's own font shows in the preview.
- Selecting a tile previews the theme on the whole page at once and shows its story. **Save** keeps it, **Cancel** goes
  back, and leaving the page without saving also goes back.
- If saving fails, the message says so and the preview stays, so the user can try again.
- Works by keyboard and screen reader as a single-choice group.

## How it behaves

- **Storage.** A nullable `users.favorite_team` (a team id), declared to Better Auth as an additional user field that
  clients can't write, and returned by `getAccount()`. It arrives with the session read pages already do, so no page makes
  an extra query. Clients can change it only through our own endpoint, never through Better Auth's
  update-user route.
- **Endpoint.** `PUT /api/account/favorite-team` with `{ teamId: string | null }`, following the existing account route:
  same-origin check, `signedOutError()` when signed out, `unknown_team` for anything that isn't one of our 30 ids.
- **Before first paint.** A readable cookie holds the team id. An inline script in the root layout accepts only a known
  id and marks the document; CSS does the rest. The cookie is a display hint and authorizes nothing.
- **Keeping it right.** The account is the truth. When the account arrives on a page and the cookie disagrees, the page
  switches to the account's team and corrects the cookie: a new device shows the default look once, on its first page.
  Pages that don't read the account (the root not-found page) rely on the cookie alone.
  Signing out, or an expired session, returns to the default look.
- **Stale pages.** Next keeps left pages mounted but hidden and may restore them with old account data. That must never
  bring back a previous team after a save, or a team after signing out.
- **Other tabs** pick up a change on their next page load.
- **Guided demo and tour.** Themed like any other page. Tour highlights must still line up.
- **If anything is missing** (cookie blocked, script blocked, unknown id) the page shows the default look and works.

## Cost limits

- Someone with no favorite team downloads at most 10 KB more, compressed, on a page load, and no pattern, mark or theme
  font.
  The exception is `/account`: the picker shows every team's pattern, so its tiles may load up to 100 KB in all; past
  that, tiles below the fold load as they come into view.
- A themed page adds one pattern (at most 6 KB compressed), one mark (the largest, the Celtics', is 39 KB before
  compression) and one font.
- Page shells stay prerendered. No page gains a database query.

## Constraints

- Next 16.5 with Cache Components, React 19, Tailwind v4 tokens, and the conventions in `CLAUDE.md`.
- Dark only. Tokens in components, never raw hex; theme data is the one new home for hex values.
- Pure theme data and color math live in `src/lib/`, test-first.
- The pages must not scroll sideways at 375px or 1440px.
- Production (`main`) is what real users see. Work happens on a branch and lands by pull request.

## Roadmap

Each stage leaves the app working. All five land together in one pull request, after stage 5, so users first see the
feature complete.

1. **Theme system.** Color roles split (including the badge tones and `over-ink`), theme data shape, contrast tests, the trim, logo mark and title font hooks, proven
   with the default look and the Timberwolves.
2. **Account and first paint.** Column and migration, endpoint, cookie, inline script, sync, sign-out.
3. **Picker.** The `/account` panel and menu link, with preview, save and cancel.
4. **All 30 themes.** In batches of about six. Each batch confirms its marked facts, passes the contrast tests, and is
   looked at on a real page.
5. **Checks.** Every page type at 375px and 1440px in several contrasting themes, no flash, cost limits, stale pages,
   and the full test, lint, typecheck and build run. Conventions added to `CLAUDE.md`.

## Left to the builder

File layout, names, how theme CSS is produced and delivered within the cost limits, how fonts are scaled, exact band
heights, exact palette values within the rules, and how stale pages are detected.
