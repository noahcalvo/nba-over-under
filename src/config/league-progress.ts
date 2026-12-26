/** The Overview's season-progress chart. */
export const LEAGUE_PROGRESS = {
  /** Calendar days in the daily view, ending on the latest result. */
  recentDays: 14,
  /** Contrast every line has on a panel, in every theme. */
  minLineContrast: 3.5,
  /** Lines closer than this in OKLab look alike: the later one takes another of its colors, or a dash pattern. */
  minColorDistance: 0.15,
} as const;
