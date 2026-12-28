"use client";

import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, LogOut } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, buttonClasses } from "@/components/ui/Button";
import { usePrefersReducedMotion } from "@/components/ui/use-prefers-reduced-motion";
import { TOUR } from "@/config/tour";
import { inflateRect, shiftRect, type Rect, type Size } from "@/lib/tour/geometry";
import { placeCallout, placePointer } from "@/lib/tour/placement";
import type { TourStep, TourTargetId } from "@/lib/tour/targets";
import { findTargets, isDisplayed } from "./dom";
import { useInteractionGate } from "./use-interaction-gate";
import { useTargetRects, type TargetArea } from "./use-target-rects";

/** Until the callout has been measured. */
const INITIAL_CALLOUT: Size = { width: 352, height: 220 };

function toHole(target: TargetArea): Rect {
  return inflateRect(target.area, TOUR.spotlightPadding);
}

/** Darkens the layer it fills, except the holes. */
function Dim({ holes }: { holes: readonly Rect[] }) {
  const maskId = useId();
  return (
    <svg className="absolute inset-0 size-full">
      <defs>
        <mask id={maskId}>
          <rect width="100%" height="100%" fill="white" />
          {holes.map((hole, index) => (
            <rect key={index} x={hole.left} y={hole.top} width={hole.width} height={hole.height} rx={14} fill="black" />
          ))}
        </mask>
      </defs>
      <rect width="100%" height="100%" className="fill-ink-950/80" mask={`url(#${maskId})`} />
    </svg>
  );
}

/** The highlight borders around a layer's holes. */
function Rings({ holes }: { holes: readonly Rect[] }) {
  return holes.map((hole, index) => (
    <div
      key={index}
      className="absolute rounded-[14px] ring-2 ring-accent/70 motion-safe:animate-pulse"
      style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height }}
    />
  ));
}

/**
 * A guided-tour step over the real UI: dims everything but the step's spotlight, points at where to act, and explains
 * it in a callout that stays on screen. Mount with key={step id} so each step starts fresh.
 */
export function TourOverlay({
  step,
  stepLabel,
  onContinue,
  exit,
  children,
}: {
  step: TourStep;
  /** E.g. "Step 2 of 8". */
  stepLabel: string;
  /** Required when the step has a continueLabel. */
  onContinue?: () => void;
  /** The one way out, always shown: e.g. "Exit demo". onExit runs before navigating to href. */
  exit: { label: string; href: string; onExit?: () => void };
  /** Step-specific controls under the text (simulation progress, finish links). */
  children?: ReactNode;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const calloutRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const exitId = useId();
  const [folded, setFolded] = useState(false);
  // Exit asks first: leaving ends the demo and its progress.
  const [confirmingExit, setConfirmingExit] = useState(false);
  const [calloutSize, setCalloutSize] = useState<Size>(INITIAL_CALLOUT);
  const ids = useMemo<TourTargetId[]>(
    () => [...new Set([...step.spotlight, ...(step.pointAt ? [step.pointAt] : [])])],
    [step],
  );
  const { targets, viewport, page, scroll } = useTargetRects(ids);
  useInteractionGate(step.interactive, calloutRef);

  // Each step: bring its spotlight on screen and move focus to the callout so its text is read first.
  useEffect(() => {
    calloutRef.current?.focus({ preventScroll: true });
    const first = step.spotlight.flatMap(findTargets).find(isDisplayed);
    first?.scrollIntoView({
      block: first.offsetHeight > window.innerHeight * 0.8 ? "start" : "center",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [step, reduceMotion]);

  useEffect(() => {
    const callout = calloutRef.current;
    if (!callout) return;
    const observer = new ResizeObserver(() => setCalloutSize({ width: callout.offsetWidth, height: callout.offsetHeight }));
    observer.observe(callout);
    return () => observer.disconnect();
  }, []);

  // Escape folds the callout out of the way (and back); it never leaves the tour.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFolded((current) => !current);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const lit = step.spotlight.flatMap((id) => targets.get(id) ?? []);
  const pageHoles = lit.filter((target) => !target.pinned).map(toHole);
  const pinnedHoles = lit.filter((target) => target.pinned).map(toHole);
  const toScreen = { top: -scroll.top, left: -scroll.left };
  // One dimming layer holds every hole, so it goes with whichever kind the step has; mixed, with the pinned ones.
  const dimPinned = pinnedHoles.length > 0;
  const dimHoles = dimPinned ? [...pinnedHoles, ...pageHoles.map((hole) => shiftRect(hole, toScreen))] : pageHoles;
  const dim = <Dim holes={dimHoles} />;

  // The callout and the arrow are placed by what is on screen, then drawn in the page when they sit against something
  // that scrolls with it.
  const onScreen = (id: TourTargetId) => targets.get(id)?.find((target) => target.visible);
  const anchor = step.spotlight.map(onScreen).find((target) => target !== undefined);
  const placement = placeCallout(
    anchor?.visible ? inflateRect(anchor.visible, TOUR.spotlightPadding) : null,
    calloutSize,
    viewport,
  );
  const calloutInPage = anchor?.pinned === false && (placement.side === "top" || placement.side === "bottom");
  const pointAt = step.pointAt ? onScreen(step.pointAt) : undefined;
  const pointer = pointAt?.visible && placePointer(pointAt.visible, viewport);
  const Arrow = pointer?.direction === "up" ? ArrowUp : ArrowDown;
  const at = (spot: { top: number; left: number }, inPage: boolean): CSSProperties =>
    inPage
      ? { position: "absolute", top: spot.top + scroll.top, left: spot.left + scroll.left }
      : { position: "fixed", top: spot.top, left: spot.left };

  return createPortal(
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-40 overflow-hidden"
        style={{ width: page.width, height: page.height }}
      >
        {!dimPinned && dim}
        <Rings holes={pageHoles} />
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
        {dimPinned && dim}
        <Rings holes={pinnedHoles} />
      </div>
      {pointer && (
        <Arrow
          aria-hidden
          className="pointer-events-none z-50 text-accent drop-shadow motion-safe:animate-bounce"
          style={{ ...at(pointer, !pointAt.pinned), width: TOUR.pointerSize, height: TOUR.pointerSize }}
        />
      )}
      <div
        ref={calloutRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="z-50 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-accent/60 bg-ink-900 p-4 shadow-2xl focus:outline-none focus-visible:outline-2 focus-visible:outline-accent"
        style={at(placement, calloutInPage)}
      >
        <div className="flex items-center gap-1">
          <p className="flex-1 text-xs font-semibold uppercase tracking-[0.2em] text-link">{stepLabel}</p>
          <Button variant="ghost" size="sm" onClick={() => setFolded((current) => !current)} aria-expanded={!folded} aria-label={folded ? "Show tip" : "Hide tip"}>
            {folded ? <ChevronUp aria-hidden className="size-4" /> : <ChevronDown aria-hidden className="size-4" />}
          </Button>
          <button
            type="button"
            aria-expanded={confirmingExit}
            onClick={() => setConfirmingExit((current) => !current)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-fog-300 hover:text-fog-50 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <LogOut aria-hidden className="size-4" />
            {exit.label}
          </button>
        </div>
        {confirmingExit && (
          <div role="alertdialog" aria-labelledby={exitId} className="mt-3 rounded-lg border border-ink-600 bg-ink-850 p-3">
            <p id={exitId} className="text-sm font-semibold text-fog-50">
              Leave the demo? Your progress won&apos;t be saved.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmingExit(false)} autoFocus>
                Stay
              </Button>
              <Link href={exit.href} onClick={exit.onExit} className={buttonClasses("primary", "sm")}>
                Leave demo
              </Link>
            </div>
          </div>
        )}
        <h2 id={titleId} className="mt-1 font-title text-xl font-semibold text-fog-50">
          {step.title}
        </h2>
        {!folded && (
          <>
            <p className="mt-2 text-sm text-fog-300">{step.body}</p>
            {step.details && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-semibold text-link">{step.details.summary}</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-fog-300">
                  {step.details.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            )}
            {children && <div className="mt-4 flex flex-col gap-3">{children}</div>}
            {step.continueLabel && onContinue && (
              <Button className="mt-4 w-full" onClick={onContinue}>
                {step.continueLabel}
              </Button>
            )}
          </>
        )}
      </div>
    </>,
    document.body,
  );
}
