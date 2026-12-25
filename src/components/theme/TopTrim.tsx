import type { ReactNode } from "react";
import { TeamTrim } from "./TeamTrim";

/** A league page's top band. globals.css hides it on a page wrapped in `WithoutTopTrim`. */
export function TopTrim() {
  return <TeamTrim placement="top" />;
}

/**
 * Marks a page that shows no top band (the draft room, where height matters). Wrap the page outside its Suspense
 * boundary, so the mark is in the prerendered shell and the band never shows. Not `useSelectedLayoutSegment`: under an
 * unknown `[leagueId]` it suspends, so the shell would have to guess and the page would jump.
 */
export function WithoutTopTrim({ children }: { children: ReactNode }) {
  return <div data-no-top-trim>{children}</div>;
}
