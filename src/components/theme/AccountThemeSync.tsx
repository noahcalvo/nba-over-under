import { Suspense } from "react";
import { readAccount } from "@/server/account";
import { ThemeSync } from "./ThemeSync";

async function Sync() {
  const { account, seenAt } = await readAccount();
  return <ThemeSync team={account?.favoriteTeam ?? null} seenAt={seenAt} signedIn={account !== null} />;
}

/**
 * For a page that reads the account but has no AccountSlot. It streams in on its own, so the shell stays prerendered,
 * and the read is the page's own (cached per request).
 */
export function AccountThemeSync() {
  return (
    <Suspense fallback={null}>
      <Sync />
    </Suspense>
  );
}
