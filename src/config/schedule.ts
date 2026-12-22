import { LINES } from "@/config/lines";
import { seasonEndYear } from "@/lib/records/season";

/** The NBA schedule and game detail pages: where games come from, the game-day clock and how long each read is reused. */
export const NBA_SCHEDULE = {
  /** The season whose games are shown. */
  season: LINES.season,
  /** Display name of the schedule source. */
  source: "ESPN",
  /** A schedule or game read gives up after this long. */
  fetchTimeoutMs: 8000,
  /** The time zone a game day is counted in: a game belongs to the Central date it tips off. */
  timeZone: "America/Chicago",
  /** Short label shown after Central times. */
  timeZoneLabel: "CT",
  /** Today's games are reused this long after a successful read. */
  currentDayCacheSeconds: 60,
  /** Any other day's games are reused this long after a successful read. */
  otherDayCacheSeconds: 900,
  /** A game's summary (box score and play data) is reused this long after a successful read. */
  summaryCacheSeconds: 60,
  /** After a failed read, wait this long before asking the source again. */
  retrySeconds: 30,
  /** How many of a team's most recent games form its form line. */
  formGames: 5,
  /** A team with at least this many wins in its form games counts as hot. */
  hotWins: 4,
  /** A team with at most this many wins in its form games counts as cold. */
  coldWins: 1,
  /**
   * The season's year, as month and day: from this day of the season's first year through the last day of its second. Only
   * these days are read from the source and linked: games of other seasons are never shown, and date links without an
   * end are an endless site to a crawler.
   */
  seasonOpens: "09-01",
  seasonCloses: "08-31",
  /** How many game days the date strip shows at once. */
  dateStripDays: 5,
} as const;

/** The schedule season's end year (2027 for "2026–27"), the year ESPN labels its games with. */
export const NBA_SEASON_YEAR = seasonEndYear(NBA_SCHEDULE.season) ?? 0;

/** The first and last game days that are read and linked (`YYYY-MM-DD`). */
export const NBA_FIRST_DAY = `${NBA_SEASON_YEAR - 1}-${NBA_SCHEDULE.seasonOpens}`;
export const NBA_LAST_DAY = `${NBA_SEASON_YEAR}-${NBA_SCHEDULE.seasonCloses}`;
