import { cookies } from "next/headers";
import Link from "next/link";
import type { ReactNode } from "react";
import { AccountSlot } from "@/components/account/AccountSlot";
import { SignInLink } from "@/components/account/SignInLink";
import { buttonClasses } from "@/components/ui/Button";
import { LANDING } from "@/config/landing";
import { LEAGUE_LIMITS } from "@/config/league";
import { THEME } from "@/config/theme";
import { STATIC_LINES } from "@/data/static-lines";
import { TEAM_INFO } from "@/data/teams";
import { TUTORIAL_VIEWER_ID } from "@/data/tutorial-league";
import { lineStyles } from "@/lib/league-progress/line-styles";
import { pickerTeams } from "@/lib/themes/picker";
import { THEMES } from "@/lib/themes/themes";
import { showcaseProgress } from "@/lib/tutorial/showcase";
import type { TeamId } from "@/lib/types";
import { LandingHeader } from "./LandingHeader";
import { LandingView } from "./LandingView";
import { LANDING_WIDTH, type LandingTeam } from "./layout";

function landingTeams(): LandingTeam[] {
  return pickerTeams().map(({ teamId, story }) => {
    const { id, city, name, prevWins } = TEAM_INFO.find((info) => info.id === teamId)!;
    return { id, city, name, prevWins, story, line: STATIC_LINES.values[id]! };
  });
}

// The same for every visitor, so worked out once per server.
const TEAMS = landingTeams();
const SHOWCASE = showcaseProgress();
const { favorites } = LANDING.showcase;
const LINES = lineStyles(SHOWCASE.managers, favorites);
// For each team the visitor may choose: theirs comes first, and a rival in a look-alike color takes another one.
const TEAM_LINES = Object.fromEntries(
  TEAMS.map(({ id }) => [id, lineStyles(SHOWCASE.managers, { ...favorites, [TUTORIAL_VIEWER_ID]: id })]),
);

/**
 * The page for someone signed out: pick a team, see the site in its look, and make a first pick that the guided demo
 * carries on from.
 */
export async function Landing() {
  // Read here so that a returning visitor's team is in the HTML, not swapped in after it.
  const remembered = (await cookies()).get(THEME.visitorCookie)?.value;
  const initialTeam: TeamId | null = remembered && Object.hasOwn(THEMES, remembered) ? remembered : null;
  return (
    <>
      <LandingHeader account={<AccountSlot placement="header" />} />
      <main className="pb-16">
        <LandingView teams={TEAMS} initialTeam={initialTeam} season={{ ...SHOWCASE, lines: LINES, teamLines: TEAM_LINES }} />
        <section className={`mt-14 lg:mt-22 ${LANDING_WIDTH}`}>
          <div className="border-t border-ink-700">
            <Way
              title="Start a league"
              text={`${LEAGUE_LIMITS.minManagers} to ${LEAGUE_LIMITS.maxManagers} people. Send one link, everybody claims a seat, and you draft live.`}
            >
              <SignInLink next="/home" className={`${buttonClasses("primary", "lg")} lg:w-full`}>
                Sign in with Google
              </SignInLink>
            </Way>
            <Way title="30/30 Challenge" text="No league? One person, all 30 teams, one public leaderboard.">
              <Link href="/challenge/leaderboard" className={`${buttonClasses("secondary", "lg")} lg:w-full`}>
                See the leaderboard
              </Link>
            </Way>
          </div>
        </section>
      </main>
    </>
  );
}

/** One way in: a row, its text and its link. */
function Way({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-12 gap-y-3 border-b border-ink-700 py-6 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_13rem] lg:py-8">
      <h2 className="font-title text-4xl font-bold leading-tight lg:text-5xl">{title}</h2>
      <p className="text-fog-300 sm:col-span-2 sm:row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">{text}</p>
      <div className="sm:row-start-1 lg:col-start-3">{children}</div>
    </div>
  );
}
