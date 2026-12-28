import type { ReactNode } from "react";

export type TrimPlacement = "top" | "sidebar" | "page" | "tile" | "hero" | "wall" | "strip";

const PLACEMENT: Record<TrimPlacement, string> = {
  // First thing in a shell's <main>, cancelling its padding.
  top: "team-trim-top bg-left-bottom -mx-4 -mt-5 mb-5 h-10 border-b border-ink-700 sm:-mx-6 lg:-mx-8 lg:-mt-8 lg:mb-8 lg:h-18",
  // Fills the slot SidebarFoot gives it, and is not worth showing in under 48px. `invisible`, since no class may set
  // display. The hairline is an inset shadow: a border would keep 1px when squeezed out.
  sidebar: "h-full bg-left-bottom [@container(height<3rem)]:invisible shadow-[inset_0_1px_0_var(--color-ink-700)]",
  page: "h-10 bg-left-bottom shrink-0 border-b border-ink-700 lg:h-18",
  tile: "h-10 w-full bg-left-bottom",
  // The landing page: the chosen team's band, then the team tiles, which show the middle of the pattern.
  hero: "h-24 bg-left-bottom border-b border-ink-700 sm:h-32 lg:h-34",
  wall: "h-16.5 bg-bottom sm:h-24 lg:h-[clamp(6rem,10.4vw,11rem)]",
  strip: "h-12 bg-bottom lg:h-21",
};

/**
 * A decorative band of the team's pattern, scaled to the band's height and repeated sideways. themes.css gives
 * `.team-trim` its pattern and shows it only under a team theme, so no class here may set `display`.
 */
export function TeamTrim({ placement }: { placement: TrimPlacement }) {
  return (
    <div
      aria-hidden
      className={`team-trim pointer-events-none bg-[length:auto_100%] bg-repeat-x ${PLACEMENT[placement]}`}
    />
  );
}

/**
 * The foot of a shell's sidebar: the band, then the account control. The band and the space under it grow into the
 * sidebar's spare height only, so a short sidebar loses them before anything else (the space fills first).
 */
export function SidebarFoot({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col justify-end">
      {/* The spare height, up to the band's full 112px; a size container, so the band can tell how much it got. */}
      <div className="min-h-0 max-h-28 flex-1 [container-type:size]">
        <TeamTrim placement="sidebar" />
      </div>
      <div aria-hidden className="max-h-3 min-h-0 flex-[1000_1_0%]" />
      {children}
    </div>
  );
}

/** A page with no shell: one band across the viewport, above a <main> that takes the rest of the height. */
export function TrimmedPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <TeamTrim placement="page" />
      {children}
    </div>
  );
}
