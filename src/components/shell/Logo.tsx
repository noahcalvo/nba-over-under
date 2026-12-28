import Link from "next/link";
import { BallIcon } from "@/components/icons/BallIcon";

/** `responsive` shrinks on phones and keeps the word, for a header that also holds two buttons. */
export function Logo({ compact = false, responsive = false }: { compact?: boolean; responsive?: boolean }) {
  const size = compact ? "size-7" : responsive ? "size-8 sm:size-10" : "size-10";
  return (
    <Link href="/" className="flex items-center gap-2 text-accent" aria-label="Courtline home">
      {/* themes.css shows one of the two: the ball, or under a team theme the team's mark. */}
      <BallIcon className={`team-ball ${size}`} />
      <span aria-hidden className={`team-mark shrink-0 bg-contain bg-center bg-no-repeat ${size}`} />
      {/* The compact logo (mobile top bar) drops the word on phones to leave room for the league menu. */}
      <span
        className={`font-display font-bold tracking-wide text-fog-50 ${compact ? "hidden text-xl sm:inline" : responsive ? "text-xl sm:text-3xl" : "text-3xl"}`}
      >
        COURTLINE
      </span>
    </Link>
  );
}
