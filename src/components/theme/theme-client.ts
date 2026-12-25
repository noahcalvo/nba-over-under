// The browser's side of the favorite team theme. One per document, shared by every ThemeSync (a page has several
// account slots) and the picker, so everything here is safe to run again.
import { THEME } from "@/config/theme";
import { TEAM_INFO } from "@/data/teams";
import { teamMarkUrl } from "@/lib/nba-logo";
import { teamFromCookie } from "@/lib/themes/boot";
import { newerReading, type ThemeReading } from "@/lib/themes/sync";
import { THEMED_TEAM_IDS } from "@/lib/themes/themed-teams";
import type { TeamId } from "@/lib/types";

const COOKIE_KEY = `${THEME.cookie}=`;
const ICON = "data-team-icon";

/** The newest reading this document has seen. */
let newest: ThemeReading | null = null;
/** The team being tried on, shown instead of the newest reading's. */
let preview: { team: TeamId | null } | null = null;
let watching = false;
/** Marks already asked for, and those that didn't load. */
const probed = new Set<TeamId>();
const failed = new Set<TeamId>();

/** Takes a server's reading of the account: remembers it, writes the cookie, and shows it unless previewing. */
export function acceptReading(reading: ThemeReading): void {
  const previous = newest;
  newest = newerReading(previous, reading);
  // Only a reading that adds something writes. A hidden page runs its effect again with what this document already
  // has, and the cookie may have moved on since, from another tab.
  const news = !previous || reading.seenAt > previous.seenAt || reading.team !== previous.team;
  if (newest === reading && news) writeCookie(reading.team);
  show();
}

/** Shows a team (or the default look, for null) without saving it or touching the cookie. */
export function previewTeam(team: TeamId | null): void {
  preview = { team };
  show();
}

export function endPreview(): void {
  if (!preview) return;
  preview = null;
  show();
}

/**
 * Signed out: the default look, here and in the next document. Dated just after what was remembered, so that replays
 * of older readings lose while any later server reading still counts.
 */
export function forgetTeam(): void {
  newest = { team: null, seenAt: (newest?.seenAt ?? 0) + 1 };
  preview = null;
  writeCookie(null);
  show();
}

function writeCookie(team: TeamId | null) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  const maxAge = team ? THEME.cookieDays * 24 * 60 * 60 : 0;
  document.cookie = `${COOKIE_KEY}${team ?? ""}; path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function cookieTeam(): TeamId | null {
  return teamFromCookie(document.cookie, COOKIE_KEY, THEMED_TEAM_IDS);
}

/**
 * A document restored from the back-forward cache remembers what was true when it was left, while the cookie has
 * followed every page since. The cookie wins, dated just after what was remembered so that this document's hidden
 * pages can't bring the old team back, while any later server reading still counts. Safe to call again.
 */
export function watchRestores(): void {
  if (watching) return;
  watching = true;
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    if (newest) newest = { team: cookieTeam(), seenAt: newest.seenAt + 1 };
    show();
  });
}

/**
 * Makes `<html>` and the tab icon match. It compares with the document rather than with what it did last, so it also
 * puts back attributes React dropped by rendering the root again.
 */
function show() {
  // Before any reading, the cookie is what the boot script showed.
  const wanted = preview ? preview.team : newest ? newest.team : cookieTeam();
  const team = wanted && THEMED_TEAM_IDS.includes(wanted) ? wanted : null;
  const root = document.documentElement;
  if (team) root.setAttribute("data-team", team);
  else root.removeAttribute("data-team");
  showMark(team);
}

function showMark(team: TeamId | null) {
  const info = TEAM_INFO.find((entry) => entry.id === team);
  const url = info ? teamMarkUrl(info.nbaId) : null;
  if (info && url && !probed.has(info.id)) {
    probed.add(info.id);
    const image = new Image();
    image.onerror = () => {
      failed.add(info.id);
      show();
    };
    image.src = url;
  }

  const broken = info !== undefined && failed.has(info.id);
  if (broken) document.documentElement.setAttribute("data-mark", "failed");
  else document.documentElement.removeAttribute("data-mark");

  // Only our own link is added or removed: Next owns the others, which stay the icon with no team.
  const icon = document.querySelector(`link[${ICON}]`);
  const href = broken ? null : url;
  if ((icon?.getAttribute("href") ?? null) === href) return;
  icon?.remove();
  if (!href) return;
  const link = document.createElement("link");
  link.setAttribute("rel", "icon");
  link.setAttribute("type", "image/svg+xml");
  link.setAttribute("sizes", "any");
  link.setAttribute("href", href);
  link.setAttribute(ICON, "");
  document.head.appendChild(link);
}
