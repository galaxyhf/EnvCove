import { and, cliTokens, desc, eq, getDb, isNull } from "@envcove/db";
import { requireDashboardUser } from "@/lib/authorization";
import { CliTokenManager } from "@/components/cli-token-manager";
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = await requireDashboardUser();
  const rows = await getDb()
    .select({
      id: cliTokens.id,
      name: cliTokens.name,
      tokenPrefix: cliTokens.tokenPrefix,
      expiresAt: cliTokens.expiresAt,
      lastUsedAt: cliTokens.lastUsedAt,
    })
    .from(cliTokens)
    .where(and(eq(cliTokens.userId, user.id), isNull(cliTokens.revokedAt)))
    .orderBy(desc(cliTokens.createdAt));
  const now = new Date();
  return (
    <CliTokenManager
      tokens={rows.map((token) => ({
        ...token,
        expiresAt: token.expiresAt?.toISOString() ?? null,
        expired: token.expiresAt !== null && token.expiresAt <= now,
        lastUsedAt: token.lastUsedAt?.toISOString() ?? null,
      }))}
    />
  );
}
