import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createHash, randomUUID } from "node:crypto";
import { compare } from "bcryptjs";
import { and, eq, getDb, users, webSessions } from "@envcove/db";
import { z } from "zod";
import { rateLimit, rateLimitSource } from "@/lib/rate-limit";

const sessionLifetime = 7 * 24 * 60 * 60;
const dummyHash = "$2b$12$D7//qmp4qRoGLHLQUCZKK.Xbdxb76ZnndElqbAIKLD8J6fb8EBF.S";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: sessionLifetime },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, deviceId: {} },
      authorize: async (credentials, request) => {
        const parsed = z.object({
          email: z.email().max(254).transform((value) => value.toLowerCase()),
          password: z.string().min(1).max(512),
          deviceId: z.uuid().optional(),
        }).safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password, deviceId = randomUUID() } = parsed.data;
        if (!(await rateLimitSource("login", request, 30, 180)) ||
            !(await rateLimit(`login:${email}`, 10, 15 * 60_000))) return null;

        const db = getDb();
        const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
        const matches = await compare(password, user?.passwordHash ?? dummyHash);
        if (!user || !matches) return null;

        const now = new Date();
        const session = {
          id: randomUUID(),
          credentialVersion: createHash("sha256").update(user.passwordHash).digest("hex"),
          userAgent: (request.headers.get("user-agent") ?? "").slice(0, 512),
          expiresAt: new Date(now.getTime() + sessionLifetime * 1000),
          createdAt: now,
          lastSeenAt: now,
          revokedAt: null,
          ipAddress: null,
        };
        const [created] = await db.insert(webSessions)
          .values({ ...session, userId: user.id, deviceId })
          .onConflictDoUpdate({ target: [webSessions.userId, webSessions.deviceId], set: session })
          .returning({ id: webSessions.id });
        if (!created) return null;
        const [current] = await db.select({ id: users.id }).from(users)
          .where(and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash))).limit(1);
        if (!current) {
          await db.update(webSessions).set({ revokedAt: new Date() }).where(eq(webSessions.id, created.id));
          return null;
        }
        return { id: user.id, name: user.name, email: user.email, sessionId: created.id };
      },
    }),
  ],
  events: {
    signOut: async (message) => {
      if (!("token" in message) || !message.token?.sessionId || !message.token.sub) return;
      await getDb().update(webSessions).set({ revokedAt: new Date() })
        .where(and(eq(webSessions.id, message.token.sessionId), eq(webSessions.userId, message.token.sub)));
    },
  },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      if (user?.sessionId) token.sessionId = user.sessionId;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      if (token.sessionId) session.sessionId = token.sessionId;
      return session;
    },
  },
});
