import { createHash } from "node:crypto";
import { and, cliTokens, eq, getDb, gt, isNull, or, users } from "@envcove/db";

export async function authenticateCli(request: Request) {
  const token = /^Bearer (ec_live_[A-Za-z0-9_-]{32})$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const now = new Date();
  const [result] = await getDb()
    .select({ token: cliTokens, user: { id: users.id, name: users.name, email: users.email } })
    .from(cliTokens)
    .innerJoin(users, eq(cliTokens.userId, users.id))
    .where(and(eq(cliTokens.tokenHash, tokenHash), isNull(cliTokens.revokedAt), or(isNull(cliTokens.expiresAt), gt(cliTokens.expiresAt, now))))
    .limit(1);
  if (!result) return null;
  await getDb()
    .update(cliTokens)
    .set({ lastUsedAt: now })
    .where(eq(cliTokens.id, result.token.id));
  return result;
}
