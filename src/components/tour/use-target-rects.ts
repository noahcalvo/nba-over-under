"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { intersectRects, sameRects, shiftRect, type Rect, type Size } from "@/lib/tour/geometry";
import type { TourTargetId } from "@/lib/tour/targets";
import { findTargets, isPinned, shownRect } from "./dom";

export interface TargetArea {
  /** Stays put on screen while the page scrolls. */
  pinned: boolean;
  /** The whole area, on screen or not: in viewport coordinates when pinned, else in page coordinates. */
  area: Rect;
  /** The part on screen, in viewport coordinates. Null when none is. */
  visible: Rect | null;
}

export interface TargetLayout {
  /** Every displayed element tagged with each id, in document order. */
  targets: ReadonlyMap<TourTargetId, readonly TargetArea[]>;
  viewport: Size;
  /** The whole page. */
  page: Size;
  /** How far the page is scrolled: page coordinates = viewport coordinates + scroll. */
  scroll: { top: number; left: number };
}

const EMPTY: TargetLayout = {
  targets: new Map(),
  viewport: { width: 0, height: 0 },
  page: { width: 0, height: 0 },
  scroll: { top: 0, left: 0 },
};

function measureTarget(element: HTMLElement, viewport: Size, scroll: TargetLayout["scroll"]): TargetArea | null {
  const shown = shownRect(element);
  if (!shown) return null;
  const pinned = isPinned(element);
  return {
    pinned,
    area: pinned ? shown : shiftRect(shown, scroll),
    visible: intersectRects(shown, { top: 0, left: 0, ...viewport }),
  };
}

function sameAreas(a: readonly TargetArea[], b: readonly TargetArea[]): boolean {
  const boxes = (areas: readonly TargetArea[]) => areas.flatMap(({ area, visible }) => (visible ? [area, visible] : [area]));
  return a.length === b.length && a.every((target, i) => target.pinned === b[i].pinned) && sameRects(boxes(a), boxes(b));
}

function sameSize(a: Size, b: Size): boolean {
  return a.width === b.width && a.height === b.height;
}

/**
 * Measures the tagged elements and re-measures (once per frame at most) on any scroll, including inside scroll
 * containers, on resize, and on DOM or layout changes. A scroll always reaches the screen before this can run, so what
 * must not lag behind the page is drawn in page coordinates, which scrolling leaves alone.
 */
export function useTargetRects(ids: readonly TourTargetId[]): TargetLayout {
  const key = ids.join(" ");
  const [layout, setLayout] = useState<TargetLayout>(EMPTY);
  useEffect(() => {
    const wanted = key === "" ? [] : (key.split(" ") as TourTargetId[]);
    let frame = 0;
    const measure = () => {
      frame = 0;
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const scroll = { top: window.scrollY, left: window.scrollX };
      // The body, not the document's scroll size: that would count the overlay itself and never shrink again.
      const page = { width: document.body.clientWidth, height: Math.floor(document.body.getBoundingClientRect().height) };
      const targets = new Map(
        wanted.map((id) => [id, findTargets(id).flatMap((element) => measureTarget(element, viewport, scroll) ?? [])]),
      );
      // Drawn in this frame: left to React's own timing, the change would show one frame later.
      flushSync(() =>
        setLayout((current) =>
          sameSize(current.viewport, viewport) &&
          sameSize(current.page, page) &&
          current.scroll.top === scroll.top &&
          current.scroll.left === scroll.left &&
          wanted.every((id) => sameAreas(current.targets.get(id) ?? [], targets.get(id) ?? []))
            ? current
            : { targets, viewport, page, scroll },
        ),
      );
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };
    schedule();
    const resizes = new ResizeObserver(schedule);
    resizes.observe(document.body);
    const mutations = new MutationObserver(schedule);
    mutations.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resizes.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [key]);
  return layout;
}
