import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cache, Suspense, type ReactNode } from "react";
import { AccountSlot } from "@/components/account/AccountSlot";
import { LegacyNotice } from "@/components/account/LegacyNotice";
import { CreateLeagueForm } from "@/components/landing/CreateLeagueForm";
import { Logo } from "@/components/shell/Logo";
import { TrimmedPage } from "@/components/theme/TeamTrim";
import { buttonClasses } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { LEAGUE_LIMITS } from "@/config/league";
import { DEMO_LEAGUE_ID } from "@/data/demo-league";
import { managerLabel } from "@/lib/league/managers";
import { getAccount } from "@/server/account";
import { listViewerLeagues } from "@/server/league";

/** The viewer's leagues, read once per request: `/`'s redirect, Your leagues and the demo panel all ask. */
export const viewerLeagues = cache(listViewerLeagues);

/** The signed-in home's page around its panels; empty, it is what shows while the account is read. */
export function SignedInFrame({ account, children }: { account?: ReactNode; children?: ReactNode }) {
  return (
    <TrimmedPage>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:py-16">
        <header className="flex min-h-11 items-center justify-between gap-3">
          <Logo />
          {account}
        </header>
        {children}
      </main>
    </TrimmedPage>
  );
}

/**
 * Home for someone signed in: what Courtline is, the challenge, the schedule, your leagues, creating a league, and the
 * demo (until you hold a seat). Signed out, it is the landing page (Landing.tsx).
 */
export function SignedInHome() {
  return (
    <SignedInFrame account={<AccountSlot placement="header" />}>
      <LegacyNotice />
      <section>
        <h1 className="font-title text-4xl font-bold sm:text-5xl">Draft the season.</h1>
        <p className="mt-2 max-w-xl text-fog-300">
          {LEAGUE_LIMITS.minManagers}–{LEAGUE_LIMITS.maxManagers} managers snake-draft Overs and Unders on every NBA win
          total, then score on how the season plays out.
        </p>
      </section>
      <Panel title="30/30 Challenge" bodyClassName="p-4 sm:p-5">
        <p className="max-w-xl text-fog-300">
          Pick Over or Under on all 30 win totals and climb the leaderboard. No league needed.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/challenge" className={buttonClasses("primary")}>
            Open the challenge
          </Link>
          <Link href="/challenge/how-it-works" className="font-semibold text-link hover:text-fog-50">
            How it works
          </Link>
        </div>
      </Panel>
      <NbaSchedule />
      <Suspense fallback={null}>
        <YourLeagues />
      </Suspense>
      <Panel title="Create league" bodyClassName="p-4 sm:p-5">
        <Suspense fallback={<div aria-busy className="h-40 animate-pulse rounded-lg bg-ink-800/60" />}>
          <CreateLeague />
        </Suspense>
      </Panel>
      <Suspense fallback={null}>
        <Demo />
      </Suspense>
    </SignedInFrame>
  );
}

async function CreateLeague() {
  const account = await getAccount();
  if (!account) return null;
  return <CreateLeagueForm accountName={account.name} />;
}

async function YourLeagues() {
  const leagues = await viewerLeagues();
  if (leagues.length === 0) return null;
  return (
    <Panel title="Your leagues">
      <ul className="divide-y divide-ink-700">
        {leagues.map((league) => (
          <li key={league.id}>
            <Link href={`/l/${league.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-ink-800 sm:px-5">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{league.name}</span>
                <span className="block text-sm text-fog-400">
                  {managerLabel(league.manager)}
                  {league.commissionerId === league.manager.id ? " · Commissioner" : ""}
                </span>
              </span>
              <ArrowRight aria-hidden className="size-4 shrink-0 text-fog-400" />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function NbaSchedule() {
  return (
    <Panel title="NBA schedule" bodyClassName="p-4 sm:p-5">
      <p className="max-w-xl text-fog-300">
        Tonight&apos;s games, standings, and who in your leagues is rooting for whom.
      </p>
      <div className="mt-4">
        <Link href="/nba" className={buttonClasses("secondary")}>
          Open the schedule
        </Link>
      </div>
    </Panel>
  );
}

async function Demo() {
  if ((await viewerLeagues()).length > 0) return null;
  return (
    <Panel title="Just looking?" bodyClassName="p-4 sm:p-5">
      <Link
        href={`/l/${DEMO_LEAGUE_ID}/draft`}
        className="inline-flex items-center gap-2 font-semibold text-link hover:text-fog-50"
      >
        Try the demo <ArrowRight aria-hidden className="size-4" />
      </Link>
      <p className="mt-1 text-sm text-fog-400">
        A guided draft: make a pick and a fade yourself, and we simulate the other managers. Nothing is saved.
      </p>
    </Panel>
  );
}
