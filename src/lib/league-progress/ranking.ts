import { formatMonthDay, formatSigned } from "@/lib/format";
import { managerLabel } from "@/lib/league/managers";
import type { ProgressPoint } from "@/lib/league-progress/progress";
import type { Manager } from "@/lib/types";

/** Highest total first, compared unrounded; ties keep the order given. */
export function rankByTotal(
  managers: readonly Manager[],
  totals: ProgressPoint["totals"],
): { manager: Manager; total: number }[] {
  return managers.map((manager) => ({ manager, total: totals[manager.id]! })).sort((a, b) => b.total - a.total);
}

/** The chart in words, for screen readers. `points` must not be empty. */
export function progressSummary(points: readonly ProgressPoint[], managers: readonly Manager[]): string {
  const latest = points.at(-1)!;
  const first = formatMonthDay(points[0]!.day);
  const last = formatMonthDay(latest.day);
  const range = points.length === 1 ? last : `${first} to ${last}`;
  const totals = rankByTotal(managers, latest.totals)
    .map(({ manager, total }) => `${managerLabel(manager)} ${formatSigned(total)}`)
    .join(", ");
  return `Projected points, ${range}. Latest: ${totals}.`;
}
