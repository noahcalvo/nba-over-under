import { Suspense, type ReactNode } from "react";
import { AccountSlot } from "@/components/account/AccountSlot";
import { LegacyNotice } from "@/components/account/LegacyNotice";
import { GlobalNav } from "@/components/shell/GlobalNav";
import { Logo } from "@/components/shell/Logo";
import { MobileHeader } from "@/components/shell/MobileHeader";
import { ViewerLeaguesMenu } from "@/components/shell/ViewerLeaguesMenu";
import { YourLeagues } from "@/components/shell/YourLeagues";
import { SidebarFoot, TeamTrim } from "@/components/theme/TeamTrim";
import { CHALLENGE } from "@/config/challenge";
import { ChallengeBottomNav, ChallengeSidebarNav } from "./ChallengeNav";

/**
 * The challenge frame: sidebar from lg, bottom tab bar below it. Prerendered; only the league lists (sidebar, mobile
 * header menu) stream in (they read the session).
 */
export function ChallengeShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 overflow-y-auto border-r border-ink-700 bg-ink-900 px-4 py-6 lg:flex">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fog-400">{CHALLENGE.season} NBA SEASON</p>
        </div>
        <ChallengeSidebarNav />
        <Suspense fallback={null}>
          <YourLeagues />
        </Suspense>
        <SidebarFoot>
          <AccountSlot placement="sidebar" />
        </SidebarFoot>
      </aside>
      <MobileHeader leagues={<ViewerLeaguesMenu />} nav={<GlobalNav />} />
      <main className="min-w-0 px-4 pb-28 pt-5 sm:px-6 lg:ml-64 lg:px-8 lg:pb-10 lg:pt-8">
        <TeamTrim placement="top" />
        <LegacyNotice />
        {children}
      </main>
      <ChallengeBottomNav account={<AccountSlot placement="tab" />} />
    </div>
  );
}
