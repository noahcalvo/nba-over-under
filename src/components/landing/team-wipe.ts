import type { MouseEvent } from "react";
import { LANDING } from "@/config/landing";

/** The page swaps its look under a growing circle, so the browser's own cross-fade is off. */
export const WIPE_CSS =
  "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}";

/** Counts choices: one made while an earlier one still waits for its title face replaces it. */
let latest = 0;

function within(ms: number, work: Promise<unknown>): Promise<unknown> {
  return Promise.race([work.catch(() => {}), new Promise((resolve) => setTimeout(resolve, ms))]);
}

/** The title face of the team a tile is marked with (`data-team`), so the new heading doesn't change face on screen. */
function titleFace(tile: Element, text: string): Promise<unknown> {
  const style = getComputedStyle(tile);
  const family = style.getPropertyValue("--font-title").trim();
  if (!family) return Promise.resolve();
  return document.fonts.load(`${style.getPropertyValue("--title-style").trim() || "normal"} 700 40px ${family}`, text);
}

/**
 * Applies a change of team: waits briefly for the team's title face, then spreads the new look in a circle
 * from where the control was pressed (its middle, from the keyboard). Without view transitions, or with reduced motion,
 * the look changes at once. `apply` must have drawn the change when it returns.
 */
export async function wipe(
  event: MouseEvent<HTMLElement>,
  { text, apply }: { text: string; apply: () => void },
): Promise<void> {
  const control = event.currentTarget;
  const box = control.getBoundingClientRect();
  const byKeyboard = event.detail === 0;
  const x = byKeyboard ? box.left + box.width / 2 : event.clientX;
  const y = byKeyboard ? box.top + box.height / 2 : event.clientY;

  const turn = ++latest;
  await within(LANDING.faceWaitMs, titleFace(control, text));
  // Replaced by a later choice, or the page was left meanwhile (Next hides it, so the control has no box).
  if (turn !== latest || control.getClientRects().length === 0) return;

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || typeof document.startViewTransition !== "function") {
    apply();
    return;
  }
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(apply);
  try {
    await transition.ready;
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: LANDING.wipeMs, easing: "cubic-bezier(0.3, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  } catch {
    // Skipped (a newer transition, a hidden tab): the change itself is still applied.
  }
}
