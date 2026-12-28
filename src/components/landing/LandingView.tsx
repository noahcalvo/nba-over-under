"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { chooseVisitorTeam, getVisitorTeam, subscribeVisitorTeam } from "@/components/theme/theme-client";
import type { TeamId } from "@/lib/types";
import { LANDING_TITLE_ID, LANDING_WIDTH, type LandingTeam } from "./layout";
import { SeasonSection, type Showcase } from "./SeasonSection";
import { wipe, WIPE_CSS } from "./team-wipe";
import { TeamStage } from "./TeamStage";
import { TeamWall } from "./TeamWall";

/**
 * The landing page's changing part. The team is the visitor's, kept by theme-client with the look itself; this holds no
 * copy of it. `initialTeam` is what the server read.
 */
export function LandingView({
  teams,
  initialTeam,
  season,
}: {
  teams: LandingTeam[];
  initialTeam: TeamId | null;
  season: Showcase;
}) {
  const teamId = useSyncExternalStore(subscribeVisitorTeam, getVisitorTeam, () => initialTeam);
  const team = teams.find((entry) => entry.id === teamId) ?? null;

  function choose(next: LandingTeam | null, event: MouseEvent<HTMLElement>) {
    if (next?.id === teamId) return;
    void wipe(event, {
      text: next?.name ?? "",
      apply() {
        // Drawn before the lines below, which need the new heading, and before the wipe takes its picture.
        flushSync(() => chooseVisitorTeam(next?.id ?? null));
        window.scrollTo({ top: 0, behavior: "instant" });
        document.getElementById(LANDING_TITLE_ID)?.focus({ preventScroll: true });
      },
    });
  }

  return (
    <>
      <style>{WIPE_CSS}</style>
      {team ? (
        <>
          <TeamStage team={team} />
          <section aria-labelledby="another-team" className="mt-6">
            <div className={`mb-3 flex items-baseline justify-between gap-4 ${LANDING_WIDTH}`}>
              <h2 id="another-team" className="font-title text-xl font-semibold">
                Try another team
              </h2>
              <button
                type="button"
                onClick={(event) => choose(null, event)}
                className="cursor-pointer py-1 font-semibold text-link underline underline-offset-3 hover:text-fog-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                No team
              </button>
            </div>
            <TeamWall variant="strip" teams={teams} current={team.id} onChoose={choose} />
          </section>
        </>
      ) : (
        <>
          <div
            className={`grid items-end justify-between gap-x-16 gap-y-5 pb-5 pt-5 lg:grid-cols-[auto_minmax(0,27rem)] lg:pb-8 ${LANDING_WIDTH}`}
          >
            <h1
              id={LANDING_TITLE_ID}
              tabIndex={-1}
              className="font-title text-[clamp(3.5rem,19vw,5.5rem)] font-bold leading-[0.9] tracking-tight outline-none lg:text-[clamp(5.5rem,8.4vw,7.6rem)]"
            >
              Who&rsquo;s{" "}
              <br />
              your team?
            </h1>
            <p className="max-w-xl text-fog-300 lg:pb-1 lg:text-lg">
              Courtline is a season-long NBA league. You and your friends draft the Over or Under on every team&rsquo;s
              win total, then sweat it for 82 games.
            </p>
          </div>
          <TeamWall variant="wall" teams={teams} current={null} onChoose={choose} />
        </>
      )}
      <SeasonSection season={season} team={team?.id ?? null} />
    </>
  );
}
