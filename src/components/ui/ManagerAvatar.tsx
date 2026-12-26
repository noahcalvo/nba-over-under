import { SEAT_BG, seatColor } from "@/components/ui/seat-colors";
import { managerInitials } from "@/lib/league/managers";
import type { Manager } from "@/lib/types";

const SIZES = { sm: "size-7 text-xs", md: "size-9 text-sm", lg: "size-12 text-lg" };

export function ManagerAvatar({
  manager,
  size = "md",
  className = "",
}: {
  manager: Manager;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white ${seatColor(SEAT_BG, manager)} ${SIZES[size]} ${className}`}
    >
      {managerInitials(manager)}
    </span>
  );
}
