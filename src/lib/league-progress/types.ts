import type { LineStyle } from "./line-styles";
import type { LeagueProgress } from "./progress";

/** What the Overview chart draws. */
export interface LeagueProgressRead {
  progress: LeagueProgress;
  /** Manager id → how their line looks. */
  lines: Readonly<Record<string, LineStyle>>;
}
