/** Favorite team themes: the cookie that carries the choice, and the limits every theme must meet. */
export const THEME = {
  cookie: "courtline_team",
  /** Safari caps a cookie written by script at 7 days; each page load that reads the account writes it again. */
  cookieDays: 365,
  /**
   * The team a signed-out visitor chose. A cookie of its own, so an account reading that names no team can't wipe it.
   */
  visitorCookie: "courtline_visitor_team",
  visitorCookieDays: 30,
  /** How long the picker waits for a save before reporting a failure. */
  saveTimeoutMs: 10_000,
  /** WCAG contrast ratio for text. */
  minText: 4.5,
  /** WCAG contrast ratio for shapes that must be seen without a label. */
  minShape: 3,
  /** WCAG contrast ratio of a theme's control outline (`ink-600`) on a panel; the default look's is 1.65. */
  minEdge: 1.5,
  /** WCAG contrast ratio for the label of a disabled filled control under a theme. */
  minDisabledText: 3,
  /** OKLab distance between a theme's highlight and the colors that mean Over, Under and negative. */
  minDistance: 0.15,
} as const;
