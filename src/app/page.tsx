import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountSlot } from "@/components/account/AccountSlot";
import { LegacyNotice } from "@/components/account/LegacyNotice";
import { Landing, viewerLeagues } from "@/components/landing/Landing";
import { Logo } from "@/components/shell/Logo";
import { TrimmedPage } from "@/components/theme/TeamTrim";
import { PageFallback } from "@/components/ui/PageFallback";

/** Signed in with a seat somewhere: straight to the most recently joined league. Otherwise the home page (/home). */
export default function Home() {
  return (
    <TrimmedPage>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:py-16">
        <header className="flex items-center justify-between gap-3">
          <Logo />
          <AccountSlot placement="header" />
        </header>
        <Suspense fallback={<PageFallback label="Loading…" />}>
          <HomeOrLeague />
        </Suspense>
      </main>
    </TrimmedPage>
  );
}

async function HomeOrLeague() {
  const [latest] = await viewerLeagues();
  if (latest) redirect(`/l/${latest.id}`);
  return (
    <>
      <LegacyNotice />
      <Landing />
    </>
  );
}
