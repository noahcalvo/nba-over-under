"use client";

import { useState, type KeyboardEvent } from "react";
import { linePath, useSize } from "@/components/ui/chart";
import { pointsAxis } from "@/lib/chart-window";
import { formatGameDayShort, formatMonthDay, formatSigned } from "@/lib/format";
import { managerLabel } from "@/lib/league/managers";
import { spacedTicks, spreadLabels } from "@/lib/league-progress/labels";
import type { LineStyle } from "@/lib/league-progress/line-styles";
import type { ProgressPoint } from "@/lib/league-progress/progress";
import { progressSummary, rankByTotal } from "@/lib/league-progress/ranking";
import { daysBetween } from "@/lib/nba-schedule/game-day";
import type { Manager } from "@/lib/types";
import { LineSwatch, ManagerMark } from "./ManagerLine";

const MARGIN = { top: 12, bottom: 26, left: 38 };
/** Right of the plot: each line's mark, and its manager's name from this chart width up. */
const NAMES_FROM = 560;
const RIGHT = { marks: 38, names: 150 };
const DATE_TICK_GAP = 64;
/** Half the width of a date label such as "Dec 13". */
const DATE_HALF_WIDTH = 24;
/** From a line's end to its mark. */
const MARK_OFFSET = 12;
const MARK_SIZE = 22;
/** An end label moved further than this from its line's end gets a leader line. */
const LEADER_AFTER = 6;
/** The tooltip's width (w-48). */
const TOOLTIP_WIDTH = 192;
/** Between the crosshair and the tooltip beside it. */
const TOOLTIP_OFFSET = 12;

/** `points` must not be empty. */
export function LeagueProgressChart({
  points,
  managers,
  lines,
  selectedId,
}: {
  points: ProgressPoint[];
  managers: Manager[];
  lines: Readonly<Record<string, LineStyle>>;
  selectedId: string;
}) {
  const [containerRef, { width, height }] = useSize<HTMLDivElement>();
  const [activeDay, setActiveDay] = useState<string | null>(null);

  const showNames = width >= NAMES_FROM;
  const right = showNames ? RIGHT.names : RIGHT.marks;
  const plotWidth = Math.max(0, width - MARGIN.left - right);
  const plotHeight = height - MARGIN.top - MARGIN.bottom;
  const plotRight = MARGIN.left + plotWidth;
  const bottom = MARGIN.top + plotHeight;
  const first = points[0]!.day;
  const last = points.length - 1;
  const span = daysBetween(first, points[last]!.day);
  const xs = points.map(
    (point) => MARGIN.left + (span === 0 ? plotWidth / 2 : (daysBetween(first, point.day) / span) * plotWidth),
  );
  const axis = pointsAxis(points.flatMap((point) => managers.map((manager) => point.totals[manager.id]!)));
  const y = (total: number) => MARGIN.top + (1 - (total - axis.min) / (axis.max - axis.min)) * plotHeight;

  const found = points.findIndex((point) => point.day === activeDay);
  const activeIndex = found === -1 ? null : found;
  const active = activeIndex === null ? null : points[activeIndex]!;

  // Beside the crosshair, on the side with more room, so the date's own points stay visible.
  const activeX = activeIndex === null ? 0 : xs[activeIndex]!;
  const tooltipLeft =
    activeX < width / 2 ? activeX + TOOLTIP_OFFSET : activeX - TOOLTIP_OFFSET - TOOLTIP_WIDTH;

  // The selected manager is drawn last, on top.
  const drawn = [...managers].sort((a, b) => Number(a.id === selectedId) - Number(b.id === selectedId));
  const ends = drawn.map((manager) => y(points[last]!.totals[manager.id]!));
  // Marks shrink rather than overlap when many managers share a short chart.
  const markGap = Math.min(MARK_SIZE + 2, plotHeight / Math.max(1, managers.length - 1));
  const markSize = Math.min(MARK_SIZE, markGap);
  const labelYs = spreadLabels(ends, markGap, MARGIN.top, bottom);

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key === "Escape") return setActiveDay(null);
    const from = activeIndex ?? last;
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setActiveDay(points[Math.min(last, Math.max(0, to))]!.day);
  }

  return (
    <div ref={containerRef} className="relative mt-4 min-h-[280px] w-full flex-1">
      {width > 0 && height > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={progressSummary(points, managers)}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={() => setActiveDay((day) => day ?? points[last]!.day)}
          onBlur={() => setActiveDay(null)}
          onPointerLeave={(event) => event.pointerType === "mouse" && setActiveDay(null)}
          className="absolute inset-0 block touch-pan-y outline-none focus-visible:outline-2 focus-visible:outline-accent"
        >
          {axis.ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={plotRight}
                y1={y(tick)}
                y2={y(tick)}
                className={tick === 0 ? "stroke-fog-400/60" : "stroke-ink-700"}
              />
              <text x={MARGIN.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize={12} className="fill-fog-300">
                {formatSigned(tick, 0)}
              </text>
            </g>
          ))}
          {spacedTicks(xs, DATE_TICK_GAP).map((index) => {
            const overflows = xs[index]! + DATE_HALF_WIDTH > width;
            return (
              <text
                key={points[index]!.day}
                x={overflows ? width : xs[index]}
                y={bottom + 18}
                textAnchor={overflows ? "end" : "middle"}
                fontSize={12}
                className="fill-fog-300"
              >
                {formatMonthDay(points[index]!.day)}
              </text>
            );
          })}

          {activeIndex !== null && (
            <line x1={xs[activeIndex]} x2={xs[activeIndex]} y1={MARGIN.top} y2={bottom} className="stroke-fog-400/60" />
          )}

          {drawn.map((manager, order) => {
            const selected = manager.id === selectedId;
            const line = points.map((point, i): [number, number] => [xs[i]!, y(point.totals[manager.id]!)]);
            const dots = activeIndex === null || activeIndex === last ? [last] : [activeIndex, last];
            const labelY = labelYs[order]!;
            const { color, dash } = lines[manager.id]!;
            return (
              <g key={manager.id}>
                {line.length > 1 && (
                  <path
                    d={linePath(line)}
                    fill="none"
                    stroke={color}
                    strokeWidth={selected ? 4 : 2}
                    strokeDasharray={dash ?? undefined}
                    strokeLinejoin="round"
                  />
                )}
                {dots.map((i) => (
                  <circle
                    key={i}
                    cx={line[i]![0]}
                    cy={line[i]![1]}
                    r={selected ? 5 : 3.5}
                    strokeWidth={1.5}
                    fill={color}
                    className="stroke-ink-850"
                  />
                ))}
                {Math.abs(labelY - ends[order]!) > LEADER_AFTER && (
                  <line
                    x1={xs[last]! + 3}
                    y1={ends[order]}
                    x2={xs[last]! + MARK_OFFSET - 1}
                    y2={labelY}
                    stroke={color}
                  />
                )}
              </g>
            );
          })}

          {points.map((point, i) => {
            const left = i === 0 ? MARGIN.left : (xs[i - 1]! + xs[i]!) / 2;
            const end = i === last ? plotRight : (xs[i]! + xs[i + 1]!) / 2;
            return (
              <rect
                key={point.day}
                x={left}
                y={MARGIN.top}
                width={Math.max(0, end - left)}
                height={plotHeight}
                fill="transparent"
                onPointerEnter={() => setActiveDay(point.day)}
                onPointerDown={() => setActiveDay(point.day)}
              />
            );
          })}
        </svg>
      )}
      {width > 0 &&
        height > 0 &&
        drawn.map((manager, order) => (
          <div
            key={manager.id}
            aria-hidden
            className="pointer-events-none absolute flex -translate-y-1/2 items-center gap-1.5 text-xs"
            style={{ left: xs[last]! + MARK_OFFSET, top: labelYs[order] }}
          >
            <ManagerMark manager={manager} line={lines[manager.id]!} size={markSize} />
            {showNames && (
              <span className={`w-28 truncate ${manager.id === selectedId ? "font-bold text-fog-50" : "text-fog-300"}`}>
                {managerLabel(manager)}
              </span>
            )}
          </div>
        ))}
      {active && width > 0 && height > 0 && (
        <Tooltip
          point={active}
          managers={managers}
          lines={lines}
          selectedId={selectedId}
          left={Math.min(Math.max(tooltipLeft, 0), width - TOOLTIP_WIDTH)}
        />
      )}
    </div>
  );
}

function Tooltip({
  point,
  managers,
  lines,
  selectedId,
  left,
}: {
  point: ProgressPoint;
  managers: Manager[];
  lines: Readonly<Record<string, LineStyle>>;
  selectedId: string;
  left: number;
}) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-0 z-10 w-48 rounded-lg border border-ink-600 bg-ink-900 px-3 py-2 text-sm shadow-lg"
      style={{ left }}
    >
      <p className="font-semibold text-fog-50">{formatGameDayShort(point.day)}</p>
      {/* Tight rows past six managers, so twelve still fit inside the chart's height. */}
      <ol className={`mt-1 ${managers.length > 6 ? "text-xs" : ""}`}>
        {rankByTotal(managers, point.totals).map(({ manager, total }) => (
          <li key={manager.id} className="flex items-center gap-2">
            <LineSwatch line={lines[manager.id]!} />
            <span className={`min-w-0 flex-1 truncate ${manager.id === selectedId ? "text-fog-50" : "text-fog-300"}`}>
              {managerLabel(manager)}
            </span>
            <span className="font-semibold tabular-nums text-fog-50">{formatSigned(total)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
