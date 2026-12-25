/** Color math for themes. Colors are `#rrggbb`, or `color(srgb r g b)` where they mustn't be rounded to bytes. */

type Rgb = [number, number, number];

/** Red, green and blue, 0–255; fractions only for a `color(srgb …)`. */
export function channels(color: string): Rgb {
  const exact = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(color);
  if (exact) return [Number(exact[1]) * 255, Number(exact[2]) * 255, Number(exact[3]) * 255];
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!match) throw new Error(`Expected a #rrggbb color, got "${color}"`);
  return [parseInt(match[1], 16), parseInt(match[2], 16), parseInt(match[3], 16)];
}

/**
 * `from` moved `share` (0–1) of the way to `to`, channel by channel. `exact` keeps the fractions, as a browser's
 * `color-mix(in srgb, …)` does.
 */
export function mix(from: string, to: string, share: number, exact = false): string {
  const target = channels(to);
  const mixed = channels(from).map((value, i) => value + (target[i] - value) * share);
  if (exact) return `color(srgb ${mixed.map((value) => value / 255).join(" ")})`;
  const bytes = mixed.map((value) => Math.round(value));
  return `#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

/** `top` at `alpha` composited over `below` in sRGB, as a browser paints it. */
export function over(top: string, alpha: number, below: string, exact = false): string {
  return mix(below, top, alpha, exact);
}

function linear(color: string): Rgb {
  return channels(color).map((byte) => {
    const value = byte / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
}

function luminance(color: string): number {
  const [r, g, b] = linear(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1–21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function okLab(color: string): Rgb {
  const [r, g, b] = linear(color);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** How different two colors look: the distance between them in OKLab. */
export function okLabDistance(a: string, b: string): number {
  const [from, to] = [okLab(a), okLab(b)];
  return Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
}
