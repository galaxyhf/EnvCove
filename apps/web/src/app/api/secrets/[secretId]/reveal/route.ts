import { decryptSecret } from "@envcove/crypto";
import { getDb, secrets, sql } from "@envcove/db";
import { requireUser } from "@/lib/authorization";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ secretId: string }> },
) {
  try {
    const user = await requireUser();
    if (!(await rateLimit(`reveal:${user.id}`, 30, 60_000)))
      return Response.json(
        { error: "Too many reveal requests" },
        { status: 429 },
      );
    const { secretId } = await params;
    const result = await getDb().execute<Pick<typeof secrets.$inferSelect, "key" | "environmentId" | "encryptedValue" | "iv" | "authTag">>(sql`
      WITH owned_secret AS (
        SELECT s.key, s.environment_id, s.encrypted_value, s.iv, s.auth_tag, e.project_id
        FROM secrets AS s
        JOIN environments AS e ON e.id = s.environment_id
        JOIN projects AS p ON p.id = e.project_id
        WHERE s.id = ${secretId}::uuid AND p.user_id = ${user.id}::uuid
      ), logged AS (
        INSERT INTO audit_logs (user_id, project_id, environment_id, action, metadata)
        SELECT ${user.id}::uuid, project_id, environment_id, 'secret.revealed', jsonb_build_object('key', key)
        FROM owned_secret
      )
      SELECT key, environment_id AS "environmentId", encrypted_value AS "encryptedValue", iv, auth_tag AS "authTag"
      FROM owned_secret
    `);
    const [secret] = result.rows;
    if (!secret) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(
      { value: decryptSecret(secret) },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}
