import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Landing } from "@/components/landing/Landing";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { SignedInHome, viewerLeagues } from "@/components/landing/SignedInHome";
import { getAccount } from "@/server/account";

/**
 * Signed out: the landing page. Signed in with a seat somewhere: straight to the most recently joined league; without
 * one, the signed-in home (/home).
 */
export default function Home() {
  return (
    <Suspense fallback={<LandingHeader />}>
      <HomeOrLeague />
    </Suspense>
  );
}

async function HomeOrLeague() {
  if (!(await getAccount())) return <Landing />;
  const [latest] = await viewerLeagues();
  if (latest) redirect(`/l/${latest.id}`);
  return <SignedInHome />;
}
