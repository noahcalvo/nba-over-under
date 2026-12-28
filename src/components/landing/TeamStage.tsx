"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { DraftBoard } from "@/components/draft/DraftBoard";
import { SIDE_BUTTON_STYLES } from "@/components/draft/SideButton";
import { TeamTrim } from "@/components/theme/TeamTrim";
import {
  getServerTutorialStore,
  getTutorialStore,
  restartTutorial,
  saveTutorial,
  subscribeTutorial,
} from "@/components/tutorial/tutorial-store";
import { buttonClasses } from "@/components/ui/Button";
import { TUTORIAL } from "@/config/tour";
import { DEMO_LEAGUE_ID } from "@/data/demo-league";
import { buildTutorialLeague, tutorialTeams } from "@/data/tutorial-league";
import { draftTotalPicks } from "@/lib/draft";
import { SIDES } from "@/lib/draft-filters";
import { formatNumber } from "@/lib/format";
import { indexTeams } from "@/lib/lines";
import { landingDraft, openDemoDraft, rivalsDue } from "@/lib/tutorial/opening";
import { simulateStep } from "@/lib/tutorial/simulation";
import type { League, Side } from "@/lib/types";
import { LANDING_TITLE_ID, LANDING_WIDTH, type LandingTeam } from "./layout";

/**
 * The chosen team: its pattern and lettering, its line to call, and the demo's own draft board. A call starts this tab's
 * demo over with that pick; the rivals then pick until the visitor is up again. The demo page carries on from there.
 */
export function TeamStage({ team }: { team: LandingTeam }) {
  const { tutorial } = useSyncExternalStore(subscribeTutorial, getTutorialStore, getServerTutorialStore);
  const [empty] = useState(buildTutorialLeague);
  const teams = useMemo(() => tutorialTeams(), []);
  const lookup = useMemo(() => indexTeams(teams), [teams]);
  const league = tutorial?.league ?? empty;
  const waiting = rivalsDue(league);
  const opening = league.draft.picks[0];

  // One rival pick at a time, each from the stored demo; every new version schedules the next.
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => {
      const stored = getTutorialStore().tutorial;
      if (stored && rivalsDue(stored.league)) {
        saveTutorial({ ...stored, league: simulateStep(stored.league, teams, "draft") });
      }
    }, TUTORIAL.pickIntervalMs);
    return () => window.clearTimeout(timer);
  }, [waiting, league.version, teams]);

  const called = (side: Side) => opening?.teamId === team.id && opening.side === side;

  return (
    <>
      <TeamTrim placement="hero" />
      <div className={LANDING_WIDTH}>
        <section className="grid items-end gap-x-8 gap-y-5 py-6 lg:grid-cols-[1fr_27rem]">
          <div>
            <h1
              id={LANDING_TITLE_ID}
              tabIndex={-1}
              className="font-title text-[clamp(2.875rem,7.4vw,6.5rem)] font-bold leading-none outline-none"
            >
              {team.name}
            </h1>
            <p className="mt-3 max-w-xl text-fog-300">{team.story}</p>
          </div>
          <div>
            <p className="text-lg font-medium">
              {team.city} won {team.prevWins} last season. This year&rsquo;s line is{" "}
              <strong className="font-semibold text-accent">{formatNumber(team.line)}</strong>. More wins than that, or
              fewer?
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {SIDES.map((side) => (
                <button
                  key={side}
                  type="button"
                  aria-pressed={called(side)}
                  onClick={() => {
                    if (!called(side)) restartTutorial(openDemoDraft({ teamId: team.id, side }));
                  }}
                  className={`flex h-16 cursor-pointer items-center justify-center gap-2 rounded-lg border font-display text-2xl font-bold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    called(side) ? SIDE_BUTTON_STYLES[side].selected : SIDE_BUTTON_STYLES[side].idle
                  }`}
                >
                  {called(side) && <Check aria-hidden className="size-6" />}
                  {side} {formatNumber(team.line)}
                </button>
              ))}
            </div>
          </div>
        </section>
        <DraftBoard
          league={league}
          teams={lookup}
          actions={<BoardAction league={league} />}
          currentAction={landingDraft(league).kind === "yours" && <DemoLink size="sm">Finish the draft</DemoLink>}
        />
      </div>
    </>
  );
}

/** The way on into this tab's demo: its draft room, or its season once the draft is done. */
function DemoLink({ done = false, size, children }: { done?: boolean; size?: "sm"; children: ReactNode }) {
  return (
    <Link href={done ? `/l/${DEMO_LEAGUE_ID}` : `/l/${DEMO_LEAGUE_ID}/draft`} className={buttonClasses("primary", size)}>
      {children}
    </Link>
  );
}

/** Where the draft stands, and the way on once it is the visitor's turn. */
function BoardAction({ league }: { league: League }) {
  const draft = landingDraft(league);
  const waiting = draft.kind === "first" || draft.kind === "rivals";
  return (
    <div className="flex h-10 items-center text-sm text-fog-300">
      {draft.kind === "first" && "You have the first pick."}
      {draft.kind === "rivals" && `Pick ${draft.pickNumber} of ${draftTotalPicks(league.draft)}`}
      {!waiting && (
        <DemoLink done={draft.kind === "done"}>{draft.kind === "done" ? "See your season" : "Finish the draft"}</DemoLink>
      )}
      {/* One summary, not a line for each simulated pick. */}
      <span role="status" className="sr-only">
        {draft.kind === "rivals" && "Your pick is in. The other managers are picking."}
        {draft.kind === "yours" && `Your turn again, at pick ${draft.pickNumber}.`}
      </span>
    </div>
  );
}
