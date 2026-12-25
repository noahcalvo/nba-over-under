import { TEAM_IDS } from "@/data/teams";
import { setFavoriteTeam } from "@/db/accounts";
import { getAccount, signedOutError } from "@/server/account";
import { getDb } from "@/server/db";
import { errorResponse, isSameOrigin, readJsonBody } from "@/server/http";

/**
 * Save the signed-in account's favorite team: `{ teamId }`, a team id or null for none. Returns
 * `{ favoriteTeam, seenAt }`, the reading the page applies; `seenAt` is taken after the write.
 */
export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return errorResponse("forbidden");
  const account = await getAccount();
  if (!account) return errorResponse(signedOutError());
  const { teamId } = await readJsonBody(request);
  if (teamId !== null && !(typeof teamId === "string" && TEAM_IDS.has(teamId))) return errorResponse("unknown_team");
  await setFavoriteTeam(await getDb(), account.userId, teamId);
  return Response.json({ favoriteTeam: teamId, seenAt: Date.now() });
}
