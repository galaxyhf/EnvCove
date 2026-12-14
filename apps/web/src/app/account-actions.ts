"use server";

import { createHash } from "node:crypto";
import { compare, hash } from "bcryptjs";
import {
  and,
  eq,
  getDb,
  isNull,
  ne,
  sql,
  users,
  webSessions,
} from "@envcove/db";
import { newPasswordSchema } from "@envcove/shared";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";
import { requireUser } from "@/lib/authorization";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  currentPassword: z.string().min(1).max(512),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1).max(512),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1).max(512),
  })
  .refine((input) => input.newPassword === input.confirmPassword, {
    message: "PASSWORD_MISMATCH",
  });

export async function updateProfile(formData: FormData) {
  const currentUser = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("INVALID_PROFILE");

  if (!(await rateLimit(`account-password:${currentUser.id}`, 10, 15 * 60_000))) throw new Error("RATE_LIMIT");

  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, currentUser.id))
    .limit(1);
  if (!user || !(await compare(parsed.data.currentPassword, user.passwordHash)))
    throw new Error("INVALID_PASSWORD");

  const [emailOwner] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);
  if (emailOwner && emailOwner.id !== user.id) throw new Error("EMAIL_IN_USE");

  const [updated] = await db
    .update(users)
    .set({
      name: parsed.data.name,
      email: parsed.data.email,
      updatedAt: new Date(),
    })
    .where(and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)))
    .returning({ id: users.id });
  if (!updated) throw new Error("INVALID_PASSWORD");
  await audit({
    userId: user.id,
    action: "account.profile_updated",
    metadata: { email: parsed.data.email },
  });
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/settings");
}

export async function changePassword(formData: FormData) {
  const currentUser = await requireUser();
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("INVALID_PASSWORD_DATA");

  if (!(await rateLimit(`account-password:${currentUser.id}`, 10, 15 * 60_000))) throw new Error("RATE_LIMIT");

  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, currentUser.id))
    .limit(1);
  if (!user || !(await compare(parsed.data.currentPassword, user.passwordHash)))
    throw new Error("INVALID_PASSWORD");

  const nextHash = await hash(parsed.data.newPassword, 12);
  const credentialVersion = createHash("sha256").update(nextHash).digest("hex");
  const result = await db.execute(sql`
    WITH changed AS (
      UPDATE users SET password_hash = ${nextHash}, updated_at = now()
      WHERE id = ${user.id}::uuid AND password_hash = ${user.passwordHash}
      RETURNING id
    ), revoked AS (
      UPDATE web_sessions SET
        credential_version = CASE WHEN id = ${currentUser.sessionId}::uuid
          THEN ${credentialVersion} ELSE credential_version END,
        revoked_at = CASE WHEN id = ${currentUser.sessionId}::uuid THEN revoked_at ELSE now() END
      WHERE user_id IN (SELECT id FROM changed) AND revoked_at IS NULL
    )
    SELECT id FROM changed
  `);
  if (!result.rows.length) throw new Error("INVALID_PASSWORD");
  await audit({
    userId: user.id,
    action: "account.password_changed",
  });
  revalidatePath("/dashboard/settings");
}

export async function revokeWebSession(sessionId: string) {
  const currentUser = await requireUser();
  const parsed = z.uuid().safeParse(sessionId);
  if (!parsed.success || parsed.data === currentUser.sessionId)
    throw new Error("INVALID_SESSION");

  const [revoked] = await getDb()
    .update(webSessions)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(webSessions.id, parsed.data),
        eq(webSessions.userId, currentUser.id),
        isNull(webSessions.revokedAt),
      ),
    )
    .returning({ id: webSessions.id });
  if (!revoked) throw new Error("SESSION_NOT_FOUND");

  await audit({
    userId: currentUser.id,
    action: "account.session_revoked",
  });
  revalidatePath("/dashboard/settings");
}

export async function revokeOtherWebSessions() {
  const currentUser = await requireUser();
  const now = new Date();

  await getDb()
    .update(webSessions)
    .set({ revokedAt: now })
    .where(
      and(
        eq(webSessions.userId, currentUser.id),
        ne(webSessions.id, currentUser.sessionId),
        isNull(webSessions.revokedAt),
      ),
    );

  await audit({
    userId: currentUser.id,
    action: "account.other_sessions_revoked",
  });
  revalidatePath("/dashboard/settings");
}
