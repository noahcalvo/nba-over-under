import { Suspense } from "react";
import { Landing } from "@/components/landing/Landing";
import { SignedInFrame, SignedInHome } from "@/components/landing/SignedInHome";
import { getAccount } from "@/server/account";

/** Everything Courtline offers, also to someone in a league: the league switcher's "All leagues & create league". */
export default function AllLeaguesHome() {
  return (
    <Suspense fallback={<SignedInFrame />}>
      <HomeOrLanding />
    </Suspense>
  );
}

async function HomeOrLanding() {
  return (await getAccount()) ? <SignedInHome /> : <Landing />;
}
