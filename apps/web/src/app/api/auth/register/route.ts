import { hash } from "bcryptjs";
import { getDb, users } from "@envcove/db";
import { registerSchema } from "@envcove/shared";
import { readRequestJson } from "@/lib/request-json";
import { rateLimit, rateLimitSource } from "@/lib/rate-limit";

export const POST = async (request: Request) => {
  const parsed = registerSchema.safeParse(await readRequestJson(request));
  if (!parsed.success) {
    return Response.json({ error: "Confira os dados e use uma senha de 12 caracteres ou mais, com até 72 bytes." }, { status: 400 });
  }
  if (!(await rateLimitSource("register", request, 10, 45)) ||
      !(await rateLimit(`register:${parsed.data.email}`, 5, 60 * 60_000))) {
    return Response.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 });
  }

  await getDb().insert(users)
    .values({ name: parsed.data.name, email: parsed.data.email, passwordHash: await hash(parsed.data.password, 12) })
    .onConflictDoNothing({ target: users.email });
  return Response.json({ ok: true }, { status: 200 });
};
