import { TeamLogo } from "@/components/ui/TeamLogo";
import { labelInitials } from "@/lib/league/managers";
import type { LineStyle } from "@/lib/league-progress/line-styles";
import type { Manager } from "@/lib/types";

/** A short stroke drawn like the manager's chart line. */
export function LineSwatch({ line }: { line: LineStyle }) {
  return (
    <svg width="22" height="8" aria-hidden className="shrink-0">
      <line x1="0" y1="4" x2="22" y2="4" strokeWidth="3" stroke={line.color} strokeDasharray={line.dash ?? undefined} />
    </svg>
  );
}

/** The favorite team's logo, or the manager's initials ringed in their line's color. Decorative: the name is beside it. */
export function ManagerMark({ manager, line, size }: { manager: Manager; line: LineStyle; size: number }) {
  if (line.team) return <TeamLogo team={line.team} size={size} />;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full border-2 bg-ink-900 font-semibold text-fog-50"
      style={{ width: size, height: size, borderColor: line.color, fontSize: Math.round(size * 0.42) }}
    >
      {labelInitials(manager)}
    </span>
  );
}
