# League-wide overview tiles and fades — design

Approved in conversation on 2026-12-26.

## Intent

The Overview is the league's page, but its four summary tiles (rank, points, picks on pace, gap to first) and its Fade
picks panel described only the selected manager, repeating the standings. They now describe the whole league and stay
the same whichever manager is selected.

## What people see

- **League Draft IQ**: a tier from S to F for the league's drafting. It adds up the points of every undrafted side: the less the
  league left on the board, the better. S at −10 or lower, A to −5, B to 0, C to +5, D below +10, F at +10 or higher.
- **Most picks on pace**: the manager with the most, e.g. "7 / 12". Ties are named.
- **Picks on pace by side**: two bars, Over and Under, each against its own number of drafted picks ("13 of 27"). One
  percentage ("57% Overs") was rejected: it reads as the share of picks drafted, and mostly is.
- **The one that got away**: the best-scoring undrafted side, or "Nothing" when none has positive points.
- **League fades**: every manager's fade, one row each, managers above the team so names have room.

"Final results" counts settled picks only ("Most correct calls", "Correct calls by side").

## Rules

- An undrafted side is any of the 60 with no retained pick; voided picks are undrafted.
- Each side scores with `evaluateCall`, no awards or fades. A team's two sides always cancel out, so the undrafted total
  is the drafted total with its sign flipped.
- League Draft IQ and The one that got away wait ("—" and why) until the draft's picks are final and every undrafted side is
  scored on the basis. They also show "—" when all 60 sides were drafted.
- Cutoffs live in `src/config/league-summary.ts`. In 40,000 random 48-pick drafts on the real records and lines of
  2026-12-26 they gave S 5%, A 16%, B 29%, C 29%, D 15%, F 5%.

## Approaches considered

1. **Replace the tiles, derived from the standings (picked):** no new data, no longer page.
2. A second, league row above the manager's: repeats the standings and lengthens the page.
3. A Title race tile (gap from first to second) as the fourth: the standings nearly show it.

## Left alone

"Closest calls" still follows the selected manager. A manager's own on-pace count and fade points total are no longer
shown on the Overview.
