import { NBA_SCHEDULE } from "@/config/schedule";

const MINUS = "−";

export const NOT_AVAILABLE = "Not available";

// Rounds half away from zero so Over and Under margins of equal size display symmetrically.
function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  const rounded = (Math.sign(value) * Math.round(Math.abs(value) * factor)) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatNumber(value: number, digits = 1): string {
  const rounded = roundTo(value, digits);
  const text = Math.abs(rounded).toFixed(digits);
  return rounded < 0 ? `${MINUS}${text}` : text;
}

/** "+1.8", "−3.4", or "0.0" when the value rounds to zero. */
export function formatSigned(value: number, digits = 1): string {
  const rounded = roundTo(value, digits);
  const text = Math.abs(rounded).toFixed(digits);
  if (rounded === 0) return text;
  return rounded > 0 ? `+${text}` : `${MINUS}${text}`;
}

export function formatOrdinal(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function formatRecord(wins: number, losses: number): string {
  return `${wins}–${losses}`;
}

const ET_PARTS = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});

/** "Oct 8, 3:42 PM ET". Fixed to Eastern and built from parts so the server and every browser render the same text. */
export function formatDateTimeET(iso: string): string {
  const part = Object.fromEntries(ET_PARTS.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${part.month} ${part.day}, ${part.hour}:${part.minute} ${part.dayPeriod} ET`;
}

/** "Nov 1, 6:02 AM" in the viewer's time zone (or `timeZone`). */
export function formatUpdatedAt(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  })
    .format(new Date(iso))
    .replace(/\u202f/g, " ");
}

const GAME_DATE = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "America/New_York",
});

/** "Wed, Oct 22": a game's date in US Eastern, the same on the server and every browser. */
export function formatGameDate(iso: string): string {
  return GAME_DATE.format(new Date(iso));
}

const CENTRAL_TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: NBA_SCHEDULE.timeZone,
});

/** "7:00 PM CT": a tip-off time in Central, built from parts so the server and every browser render the same text. */
export function formatTimeCT(iso: string): string {
  const part = Object.fromEntries(CENTRAL_TIME.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${part.hour}:${part.minute} ${part.dayPeriod} ${NBA_SCHEDULE.timeZoneLabel}`;
}

const GAME_DAY_SHORT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const GAME_DAY_LONG = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

// A game day is a calendar date, so it is formatted at noon UTC: the same date in every time zone.
function partsOf(formatter: Intl.DateTimeFormat, day: string): Record<string, string> {
  return Object.fromEntries(formatter.formatToParts(new Date(`${day}T12:00:00Z`)).map((p) => [p.type, p.value]));
}

/** "Wed, Oct 21": a game day (`YYYY-MM-DD`) without a year. */
export function formatGameDayShort(day: string): string {
  const part = partsOf(GAME_DAY_SHORT, day);
  return `${part.weekday}, ${part.month} ${part.day}`;
}

/** "Dec 13": a game day (`YYYY-MM-DD`) without its weekday or year. */
export function formatMonthDay(day: string): string {
  const part = partsOf(GAME_DAY_SHORT, day);
  return `${part.month} ${part.day}`;
}

/** "Wednesday, Oct 21, 2026": a game day (`YYYY-MM-DD`) with its weekday and year. */
export function formatGameDayLong(day: string): string {
  const part = partsOf(GAME_DAY_LONG, day);
  return `${part.weekday}, ${part.month} ${part.day}, ${part.year}`;
}
