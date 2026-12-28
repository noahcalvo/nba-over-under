import { THEME } from "@/config/theme";
import type { TeamId } from "@/lib/types";

/** A value as script source that can't close the `<script>` element around it. */
function literal(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * The team a `document.cookie` string names: the first cookie called `key` (`name=`) wins, and only an id in `ids`
 * counts. The boot script embeds this function's source, so it must use nothing but its arguments.
 */
export function teamFromCookie(cookie: string, key: string, ids: readonly TeamId[]): TeamId | null {
  const part = cookie
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.indexOf(key) === 0);
  const id = part === undefined ? null : part.slice(key.length);
  return id !== null && ids.indexOf(id) !== -1 ? id : null;
}

/**
 * The inline script for `<head>`: marks `<html>` with the cookie's team before the first paint, the account's or else
 * the signed-out visitor's. Only a known team id is accepted, and anything that goes wrong leaves the default look.
 */
export function bootScript(teamIds: readonly TeamId[]): string {
  const key = literal(`${THEME.cookie}=`);
  const visitorKey = literal(`${THEME.visitorCookie}=`);
  return `(function(){try{var read=${teamFromCookie.toString()},ids=${literal(teamIds)},id=read(document.cookie,${key},ids)||read(document.cookie,${visitorKey},ids);if(id)document.documentElement.setAttribute("data-team",id)}catch(e){}})()`;
}
