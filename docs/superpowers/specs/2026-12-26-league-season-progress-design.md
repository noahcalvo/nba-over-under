# League season progress chart — design

Approved in conversation on 2026-12-26.

## Intent

The team page has a "Season progress" chart. Give the league the same thing: how each manager's projected points have
moved over the season, day by day and week by week, so the standings have a story instead of only a current number.

## What people see

- A "Season progress" panel on the league Overview, styled like the team page's: under the picks, in their column, on wide
  screens (it grows to the side column's height), and after the side panels below that.
- One line per manager in their favorite team's color, or a seat color without one. Lines that would look alike take another
  of the team's colors, then a dash pattern. The manager selected in the standings is bold, the others thinner.
  Each line ends in the team's logo (or the manager's initials) and, where there is room, the manager's name, so color is
  never the only cue.
- "Last 2 weeks": one point per calendar day. "Full season": one point per week (each Sunday), plus the first and latest day.
- Hover, tap or arrow keys pick a date; a tooltip ranks every manager's points on it. A legend names every line.

## What a point means

The projected standings (`computeStandings`, `projected`: picks, fades and awards) from each team's record through that
Central game day, with the league's final picks and frozen lines. The lines start on the first day every drafted team has
played. The last point always uses the stored records, so it equals the projected standings on the same page.

## Data

ESPN is the only source of past days and is too heavy to read on the Overview (about 1 MB per team). A new table
`team_results` holds each team's completed games (day and W/L) per season. The records cron and the commissioner's refresh
update it right after the records, reading only teams whose stored results don't add up to their record. The first run
fills in the whole season. A failed read leaves that team for the next run and never fails the records refresh.

## Approaches considered

1. **Store game results (picked):** fast Overview, full history; one new table.
2. Read ESPN when the page opens: no table, but about 30 MB and 5 s on a cold server.
3. Store the standings daily from now on: simplest, but loses the season so far.

## States

- Picks not final: "The chart starts once the draft's picks are final."
- A drafted team hasn't played: "The chart starts once every drafted team has played."
- Records but no stored results for a drafted team: "Game history hasn't loaded yet. It arrives with the next records refresh."
- Stored results don't add up to the records: the chart shows, with a note that recent days may be missing.
- Read failed: "Game history unavailable". The rest of the Overview is unaffected.

## Non-goals

- The guided demo (its simulated games have no dates): no panel there. `RECORD_SOURCE=static` has no dated results either.
- Forecasting future days. The `final` basis (a settled season's projection equals its final result).
- Changing avatar colors.
