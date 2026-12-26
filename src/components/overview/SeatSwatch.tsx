import { SEAT_LINE, seatColor } from "@/components/ui/seat-colors";
import type { Manager } from "@/lib/types";

/** A short stroke in the manager's chart-line color. */
export function SeatSwatch({ manager }: { manager: Manager }) {
  return (
    <svg width="16" height="8" aria-hidden className="shrink-0">
      <line x1="0" y1="4" x2="16" y2="4" strokeWidth="3" className={seatColor(SEAT_LINE, manager)} />
    </svg>
  );
}
