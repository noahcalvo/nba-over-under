# Pick-your-team landing page: design

Status: waiting for approval. Mockup: `wiremocks/landing/index.html` (clickable; `?team=MIN` opens on a team). It shows the
intended look; where it and this document differ, this document wins.

## Intent

The user's words: "Redo the landing page to show off favorite team designs, flaunting the design and ux of the site, and
reducing the AI feel of the current 'landing page'."

Today's page is a slogan over four near-identical cards. The 30 team themes, the most distinctive thing in Courtline, are
invisible until someone signs in and opens `/account`. The new page makes them the opening question, and lets a visitor
make a real pick in a real draft before asking for anything.

## Goals

- The first screen is the artwork: all 30 patterns, and one question.
- Tapping a team changes the whole page to that team's look.
- One more tap makes a real first pick, and the demo carries on from it.
- "Sign in" and "Try the demo" are visible at the top at all times.
- The chosen look stays with the visitor through the demo and the rest of the site.

## Non-goals

- Redesigning the guided demo, its tour, or the signed-in home.
- New themes, or changes to existing ones.
- Marketing extras: testimonials, feature grids, FAQs, email capture.

## Anti-goals (a failure even if it technically works)

- It reads as a template: a slogan, a centered hero, a row of feature cards.
- A picture of the product where the product itself could be.
- A pattern behind text.
- Someone already in a league having to pass through it.

## Approaches considered

1. **Pick-your-team page (chosen by the user).** The themes are the pitch, and one pick leads into the demo. More to build.
2. Signed-out visitors land straight in the demo. Playable at once, but a full draft board is a lot to take in cold,
   above all on a phone, and it opens dimmed behind a tour box.

Everything below is my call, for the user to correct when reading.

## Who sees it

| Viewer | `/` | `/home` |
|---|---|---|
| Signed out | new page | new page |
| Signed in, no league | today's home | today's home |
| Signed in, in a league | their latest league, as today | today's home |

Today's home stays a working page (your leagues, create a league, challenge, schedule, demo). Its challenge text is
corrected: it still says to lock in "before opening night", which passed in October.
`LegacyNotice` keeps showing wherever it does today.

## The page

**Before a team is chosen**

- Header: logo, "Sign in" (outlined), "Try the demo" (filled). Not sticky.
- "Who's your team?", very large, and one sentence: "Courtline is a season-long NBA league. You and your friends draft the
  Over or Under on every team's win total, then sweat it for 82 games."
- The wall: 30 tiles edge to edge across the full width, alphabetical by city. 10 columns, 5 below `lg`. Each
  shows the middle of its team's pattern, with the nickname under it in the team's highlight color. No team logos here.
- At 1440 × 900 the whole wall fits on the first screen.

**After a team is chosen**

- The new look spreads across the page in a circle from the tapped tile (about 0.6 s). With reduced motion, or a browser
  without view transitions, it switches at once. The team's title face is given a short moment to load first, never long
  enough to feel stuck.
- A full-width band of the pattern, then the nickname in the team's own face, and its one-sentence story.
- The call: "Minnesota won 49 last season. This year's line is 47.5. More wins than that, or fewer?" with large Under and
  Over buttons. Wins come from `prevWins` and lines from `STATIC_LINES`, the demo's own.
- The draft board: the demo's real board, three rounds high, with the visitor on the clock.
- "Try another team": the wall folded to one thin strip (rows of 6 on phones, at least 44px each way), and "No team" to go
  back to the opening screen.

**Below, in both states**

- "Every game moves the standings.": two sentences on scoring and the fade, beside the real season progress chart fed a
  simulated demo season, labeled as simulated.
- Two plain rows divided by lines, not cards: "Start a league" (sign in with Google) and "30/30 Challenge" (the
  leaderboard). The challenge text must hold in every phase, so it names no deadline.

## How it behaves

**Making the call.** Over or Under starts a demo draft in this tab with that pick as pick 1, through the same rules as
the demo (`applyTutorialCommand`). The three rivals then pick on the board at the demo's pace and stop when the snake comes
back to the visitor at pick 8. The board's header and the visitor's cell at pick 8 then offer "Finish the draft", which opens `/l/demo/draft`; the demo
resumes there at its "A snake draft" step, since the first two steps are already done.

- Changing side, or calling another team, starts the draft over.
- Choosing another team without calling it leaves the board alone.
- Coming back with a demo already under way shows its board and "Finish the draft"; with one finished, "See your season",
  which opens `/l/demo`.
- "Try the demo" with no pick opens the demo at step 1, as today.
- All demo state stays in the one tutorial store. The page keeps no copy.

**Keeping the look.** A signed-out choice is remembered in this browser by a small cookie of its own, separate from
the account's display hint, so an account reading can't wipe it by accident. It is applied before first paint, like the
account's, and themes every page while signed out. It authorizes nothing.

- The account always wins: signed in with a favorite team, that team shows and the visitor choice is dropped.
- Signing in with no favorite team saves the visitor choice as the favorite, through the existing endpoint, then drops it.
  They answered "Who's your team?" a minute earlier; losing the look on sign-in would feel broken. It can be changed on
  `/account` as usual. If saving fails, the look stays and the next page load tries again.
- Signing out returns to the default look, as today.
- This replaces one rule in the team themes design: "signed out, Courtline looks exactly as it does today" becomes "signed
  out with no team chosen".

**Access.** Both the wall and the strip are single-choice groups that work by keyboard and screen reader; each tile is
named by city and nickname. After a choice, focus moves to the team's heading. Simulated picks are announced as one
summary, not seven interruptions. With no script the headline, wall, text, sign-in and demo links still show.

**Failures.** Patterns are our own files. If a team's mark or a logo can't load, the existing fallbacks apply. If the
browser refuses storage, the demo and the look still work for that page load.

## Constraints

- Dark only, tokens in components, no raw hex outside theme data. Over and Under keep their colors in every theme.
- Never scrolls sideways at 375px or 1440px, in any of the 30 themes. ("Trail Blazers" and "Timberwolves" are the longest.)
- The page is prerendered up to what depends on the account, and adds no database query.
- Cost: all 30 patterns together are about 10 KB compressed. Only the chosen team's face and mark load. The landing page
  itself is about 19 KB heavier than the old one, for the draft board and the chart (as built, both are in the page's own script
  rather than loaded after the first screen: the new heading has to be there at once to take the focus). Every other page stays inside the existing 10 KB themes budget.
- Sign-in links stay plain links through `SignInLink`, never prefetched.
- NBA marks: choosing a team shows its mark in the header, now to anyone and not only to signed-in users. The existing
  rule (licensing check before any public launch) covers this and becomes more pressing.

## Checks

- Unit tests for what is pure: the visitor choice against account readings, starting a draft from a call, where the rivals
  stop, and the season points behind the chart.
- By eye at 375px and 1440px, in the default look and at least six contrasting themes, plus keyboard only and reduced
  motion.
- Signed out, signed in with and without a league, and the way through: team, call, finish the draft, sign in.
- `npm test`, lint, typecheck, build.

## Left to the builder

Component and file boundaries, the cookie's name and lifetime, how the circle transition is built, exact spacing, and how
the simulated season for the chart is produced.
