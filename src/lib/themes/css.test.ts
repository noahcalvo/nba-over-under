import { describe, expect, it } from "vitest";
import { channels, mix } from "./color";
import { themesCss } from "./css";
import { THEMES } from "./themes";
import { DEFAULT_TOKENS, themeTokens } from "./tokens";
import { THEME_TOKENS } from "./types";

const css = themesCss(Object.values(THEMES));

/** The declarations of the first rule whose selector is exactly `selector`. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {\n`);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries(
    [...body.matchAll(/^\s*([\w-]+):\s*(.+);$/gm)].map(([, property, value]) => [property, value]),
  );
}

describe("themesCss", () => {
  // `npm run themes:build` rewrites the file; a plain test run fails when it is out of date.
  it("is the generated stylesheet", async () => {
    await expect(css).toMatchFileSnapshot("../../app/themes.css");
  });

  it("says it is generated", () => {
    expect(css).toMatch(/^\/\* Generated[^*]*npm run themes:build[^*]*\*\//);
  });

  it("gives a team its tokens, title settings, pattern and mark", () => {
    const tokens = themeTokens(THEMES.MIN);
    const own = ["ink-950", "accent", "brand", "brand-strong", "brand-ink", "highlight", "highlight-soft"] as const;
    expect(block('[data-team="MIN"]')).toEqual({
      ...Object.fromEntries(own.map((token) => [`--color-${token}`, tokens[token]])),
      "--theme-tint": THEMES.MIN.tint,
      "--title-style": "normal",
      "--title-size-adjust": "none",
      "--team-trim-display": "block",
      "--team-pattern": 'url("/themes/patterns/MIN.svg")',
      "--team-mark": 'url("https://cdn.nba.com/logos/nba/1610612750/primary/D/logo.svg")',
    });
  });

  // Variables worked out on an ancestor don't recompute below it, so this has to match each `data-team` element itself.
  it("derives the other tokens on every data-team element, before the default look overrides them", () => {
    expect(block("[data-team]")).toMatchObject({
      "--color-ink-900": "color-mix(in srgb, var(--theme-tint) 5%, var(--color-ink-950))",
      "--color-fog-50": "color-mix(in srgb, var(--theme-tint) 5%, #ffffff)",
      "--color-thumb": "var(--color-ink-950)",
      "--color-link": "var(--color-accent)",
    });
    // Same specificity, so the later rule wins.
    expect(css.indexOf('\n[data-team="none"] {')).toBeGreaterThan(css.indexOf("\n[data-team] {"));
  });

  /** What a browser makes of a declaration's value inside a team's element, rounded to a hex. */
  function resolve(value: string, scope: Record<string, string>): string {
    const mixed = /^color-mix\(in srgb, (.+) ([\d.]+)%, (.+)\)$/.exec(value);
    if (mixed) return mix(resolve(mixed[3], scope), resolve(mixed[1], scope), Number(mixed[2]) / 100);
    const variable = /^var\((--[\w-]+)\)$/.exec(value);
    if (variable) return resolve(scope[variable[1]], scope);
    return value;
  }

  it.each(Object.values(THEMES))("$teamId gets every token from the stylesheet, to within 1 a channel", (theme) => {
    const scope = { ...block("[data-team]"), ...block(`[data-team="${theme.teamId}"]`) };
    const tokens = themeTokens(theme);
    for (const token of THEME_TOKENS) {
      const got = resolve(scope[`--color-${token}`], scope);
      if (tokens[token].startsWith("rgb")) expect(got, token).toBe(tokens[token]);
      else {
        const [a, b] = [channels(got), channels(tokens[token])];
        a.forEach((value, i) => expect(Math.abs(value - b[i]), `${token} ${got} ${tokens[token]}`).toBeLessThanOrEqual(1));
      }
    }
  });

  it("marks the current phone tab with a bar as well as a color, under a theme only", () => {
    expect(css).toContain(
      'html[data-team] .tab-link[aria-current="page"]::before {\n  content: "";\n  position: absolute;\n  top: 0;\n  right: 0;\n  left: 0;\n  border-top: 2px solid var(--color-accent);\n}',
    );
  });

  it("gives the draft board's current cell an accent border, under a theme only", () => {
    expect(css).toContain("html[data-team] .draft-current {\n  border-color: var(--color-accent);\n}");
  });

  it("writes a theme's italic and size adjustment", () => {
    const [italic] = [{ ...THEMES.MIN, title: { italic: true, sizeAdjust: 0.45 } }];
    const out = themesCss([italic]);
    expect(out).toContain("--title-style: italic;");
    expect(out).toContain("--title-size-adjust: 0.45;");
  });

  it('puts the default look back under data-team="none"', () => {
    expect(block('[data-team="none"]')).toEqual({
      ...Object.fromEntries(THEME_TOKENS.map((token) => [`--color-${token}`, DEFAULT_TOKENS[token]])),
      "--title-style": "normal",
      "--title-size-adjust": "none",
      "--font-title": "initial",
      "--team-trim-display": "none",
      "--team-pattern": "none",
      "--team-mark": "none",
    });
  });

  // Inherited, so a trim follows the nearest data-team at any depth, and hides where there is none.
  it("shows the trim under a team and hides it everywhere else", () => {
    expect(block('[data-team="MIN"]')["--team-trim-display"]).toBe("block");
    expect(block('[data-team="none"]')["--team-trim-display"]).toBe("none");
    expect(block(".team-trim").display).toBe("var(--team-trim-display, none)");
  });

  it("feeds the pattern and mark through inherited properties", () => {
    expect(css).toContain(".team-trim {\n  background-image: var(--team-pattern);\n");
    expect(css).toContain(".team-mark {\n  background-image: var(--team-mark);\n}");
  });

  it("gives a disabled filled control a neutral surface and muted text, under a theme only", () => {
    expect(css).toContain(
      "@media not (forced-colors: active) {\n  html[data-team] .bg-brand:disabled {\n    background-color: var(--color-ink-700);\n    color: var(--color-fog-400);\n    opacity: 1;\n  }\n}",
    );
  });

  it("shows capitalized titles as typed in the script faces alone", () => {
    expect(css).toContain(
      '[data-team="LAC"] .title-caps,\n[data-team="MIA"] .title-caps {\n  text-transform: none;\n  letter-spacing: normal;\n}',
    );
  });
});
