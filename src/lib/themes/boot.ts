import { THEME } from "@/config/theme";
import type { TeamId } from "@/lib/types";

/** A value as script source that can't close the `<script>` element around it. */
function literal(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * The inline script for `<head>`: marks `<html>` with the cookie's team before the first paint. Only a known team id
 * is accepted, and anything that goes wrong leaves the default look.
 */
export function bootScript(teamIds: readonly TeamId[]): string {
  return `(function(){try{var ids=${literal(teamIds)},key=${literal(`${THEME.cookie}=`)},parts=document.cookie.split(";");for(var i=0;parts.length>i;i++){var part=parts[i].trim();if(part.indexOf(key)===0){var id=part.slice(key.length);if(ids.indexOf(id)!==-1)document.documentElement.setAttribute("data-team",id);return}}}catch(e){}})()`;
}
