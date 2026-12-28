// The browser's side of the favorite team theme. One per document, shared by every ThemeSync (a page has several
// account slots) and the picker, so everything here is safe to run again.
import { sendJson } from "@/components/access/send-json";
import { THEME } from "@/config/theme";
import { teamFromCookie } from "@/lib/themes/boot";
import { newerReading, type ThemeReading } from "@/lib/themes/sync";
import { THEMED_TEAM_IDS } from "@/lib/themes/themed-teams";
import type { TeamId } from "@/lib/types";

const COOKIE_KEY = `${THEME.cookie}=`;
const VISITOR_KEY = `${THEME.visitorCookie}=`;
const ICON = "data-team-icon";

/** The newest reading this document has seen. */
let newest: ThemeReading | null = null;
/** The team being tried on, shown instead of the newest reading's. */
let preview: { team: TeamId | null } | null = null;
let watching = false;
/** Signed out here, and no signed-out reading from a server yet: a reading with a team was made before the sign-out. */
let signingOut = false;
/** Marks already asked for, and those that didn't load. */
const probed = new Set<TeamId>();
const failed = new Set<TeamId>();
/** The visitor's choice when the browser refused to store it, kept for this page load. */
let unstored: { team: TeamId | null } | null = null;
/** A save of the visitor's team is running or has failed: one failed try per document. */
let adopting = false;
const visitorListeners = new Set<() => void>();

/** Takes a server's reading of the account: remembers it, writes the cookie, and shows it unless previewing. */
export function acceptReading(reading: ThemeReading): void {
  if (signingOut) {
    if (reading.team || reading.seenAt < (newest?.seenAt ?? 0)) return;
    signingOut = false;
  }
  const previous = newest;
  newest = newerReading(previous, reading);
  // Only a reading that adds something writes. A hidden page runs its effect again with what this document already
  // has, and the cookie may have moved on since, from another tab.
  const news = !previous || reading.seenAt > previous.seenAt || reading.team !== previous.team;
  const applied = newest === reading && news;
  if (applied) writeCookie(COOKIE_KEY, reading.team, THEME.cookieDays);
  // The account turns out to have the team being tried on: nothing left to preview.
  if (preview && preview.team === newest.team) preview = null;
  show();
  // The account has a team, which wins for good.
  if (applied && reading.team) dropVisitorTeam();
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
 * Drops a preview when the document is left, so one restored from the back-forward cache never shows an unsaved team,
 * and tells the caller to drop the choice behind it. Returns the unsubscribe.
 */
export function watchLeaving(onLeave: () => void): () => void {
  function leave() {
    endPreview();
    onLeave();
  }
  window.addEventListener("pagehide", leave);
  return () => window.removeEventListener("pagehide", leave);
}

/**
 * Signed out: the default look, here and in the next document. A navigation started before the sign-out can still land,
 * with a later reading that names a team, so teams are ignored until a server reads signed out. Dated just after what
 * was remembered, so that a hidden page's older signed-out reading doesn't count as that.
 */
export function forgetTeam(): void {
  signingOut = true;
  newest = { team: null, seenAt: (newest?.seenAt ?? 0) + 1 };
  preview = null;
  writeCookie(COOKIE_KEY, null, THEME.cookieDays);
  dropVisitorTeam();
  show();
}

/** Remembers and shows a signed-out visitor's team (null for none). The account's team, when it has one, wins. */
export function chooseVisitorTeam(team: TeamId | null): void {
  writeCookie(VISITOR_KEY, team, THEME.visitorCookieDays);
  unstored = teamFromCookie(document.cookie, VISITOR_KEY, THEMED_TEAM_IDS) === team ? null : { team };
  show();
  for (const listener of visitorListeners) listener();
}

export function getVisitorTeam(): TeamId | null {
  return unstored ? unstored.team : teamFromCookie(document.cookie, VISITOR_KEY, THEMED_TEAM_IDS);
}

export function subscribeVisitorTeam(listener: () => void): () => void {
  visitorListeners.add(listener);
  return () => void visitorListeners.delete(listener);
}

export function dropVisitorTeam(): void {
  if (getVisitorTeam()) chooseVisitorTeam(null);
}

/**
 * Signed in without a favorite team: saves the visitor's as the account's. True once saved; on failure the visitor
 * cookie stays, for the next page load to try.
 */
export async function adoptVisitorTeam(): Promise<boolean> {
  const teamId = getVisitorTeam();
  if (!teamId || adopting) return false;
  adopting = true;
  const result = await sendJson("/api/account/favorite-team", "PUT", { teamId }, { timeoutMs: THEME.saveTimeoutMs });
  if (!result.ok || typeof result.data.seenAt !== "number") return false;
  adopting = false;
  acceptReading({ team: result.data.favoriteTeam as TeamId | null, seenAt: result.data.seenAt });
  return true;
}

function writeCookie(key: string, team: TeamId | null, days: number) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  const maxAge = team ? days * 24 * 60 * 60 : 0;
  document.cookie = `${key}${team ?? ""}; path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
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
    // A document left that long ago has no navigation still landing, and may have been signed in to again.
    signingOut = false;
    if (newest) newest = { team: cookieTeam(), seenAt: newest.seenAt + 1 };
    show();
    for (const listener of visitorListeners) listener();
  });
}

/**
 * Makes `<html>` and the tab icon match. It compares with the document rather than with what it did last, so it also
 * puts back attributes React dropped by rendering the root again.
 */
function show() {
  // Before any reading, the cookies are what the boot script showed. With no account team, the visitor's shows.
  const wanted = preview ? preview.team : ((newest ? newest.team : cookieTeam()) ?? getVisitorTeam());
  const team = wanted && THEMED_TEAM_IDS.includes(wanted) ? wanted : null;
  const root = document.documentElement;
  if (team) root.setAttribute("data-team", team);
  else root.removeAttribute("data-team");
  showMark(team);
}

/**
 * The mark's address for the team `<html>` is marked with, from the generated stylesheet's `--team-mark`. Read there so
 * that the team data stays out of this script, which every shell loads.
 */
function markUrl(): string | null {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--team-mark");
  return /url\(["']?([^"')]+)/.exec(value)?.[1] ?? null;
}

function showMark(team: TeamId | null) {
  const url = team ? markUrl() : null;
  if (team && url && !probed.has(team)) {
    probed.add(team);
    const image = new Image();
    image.onerror = () => {
      failed.add(team);
      show();
    };
    image.src = url;
  }

  const broken = team !== null && failed.has(team);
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
