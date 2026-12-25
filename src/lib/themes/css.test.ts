import { describe, expect, it } from "vitest";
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
    expect(block('[data-team="MIN"]')).toEqual({
      ...Object.fromEntries(THEME_TOKENS.map((token) => [`--color-${token}`, tokens[token]])),
      "--title-style": "normal",
      "--title-size-adjust": "none",
      "--team-trim-display": "block",
      "--team-pattern": 'url("/themes/patterns/MIN.svg")',
      "--team-mark": 'url("https://cdn.nba.com/logos/nba/1610612750/primary/D/logo.svg")',
    });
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
