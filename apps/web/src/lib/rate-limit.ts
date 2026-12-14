import { createHash, randomInt } from "node:crypto";
import { isIP } from "node:net";
import { getDb, sql } from "@envcove/db";

export const rateLimitSource = (scope: string, request: Request, perIp: number, fallback: number) => {
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  return ip && isIP(ip) ? rateLimit(`${scope}:ip:${ip}`, perIp) : rateLimit(`${scope}:fallback`, fallback);
};

export const rateLimit = async (identity: string, limit: number, windowMs = 60_000) => {
  const key = createHash("sha256").update(identity).digest("hex");
  const duration = sql`${windowMs} * interval '1 millisecond'`;
  const db = getDb();
  const result = await db.execute(sql`
    INSERT INTO rate_limit_buckets (key, count, reset_at)
    VALUES (${key}, 1, now() + ${duration})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limit_buckets.reset_at <= now()
        THEN 1 ELSE rate_limit_buckets.count + 1 END,
      reset_at = CASE WHEN rate_limit_buckets.reset_at <= now()
        THEN excluded.reset_at ELSE rate_limit_buckets.reset_at END
    WHERE rate_limit_buckets.reset_at <= now() OR rate_limit_buckets.count < ${limit}
    RETURNING 1
  `);
  if (result.rows.length > 0 && randomInt(10) === 0) {
    await db.execute(sql`
      DELETE FROM rate_limit_buckets WHERE key IN (
        SELECT key FROM rate_limit_buckets WHERE reset_at <= now()
        ORDER BY reset_at LIMIT 200 FOR UPDATE SKIP LOCKED
      )
    `).catch(() => undefined);
  }
  return result.rows.length > 0;
};
