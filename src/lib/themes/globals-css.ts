/** Tests only: the default look's values, read from `src/app/globals.css`. */
import { readFileSync } from "node:fs";
import { THEME_TOKENS, type ThemeToken, type ThemeTokens } from "./types";

const CSS = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");

export function cssColor(name: string): string {
  const value = new RegExp(`--color-${name}:\\s*([^;]+);`).exec(CSS)?.[1]?.trim();
  if (!value) throw new Error(`globals.css has no --color-${name}`);
  return value;
}

/** The default look's tokens. Its highlights are `color-mix` of the accent with transparent: the accent at that alpha. */
export function globalsCssTokens(): ThemeTokens {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(cssColor("accent").slice(at, at + 2), 16));
  const value = (token: ThemeToken) => {
    const css = cssColor(token);
    const tint = /^color-mix\(in oklab, var\(--color-accent\) (\d+)%, transparent\)$/.exec(css);
    return tint ? `rgb(${r} ${g} ${b} / ${Number(tint[1]) / 100})` : css;
  };
  return Object.fromEntries(THEME_TOKENS.map((token) => [token, value(token)])) as ThemeTokens;
}
