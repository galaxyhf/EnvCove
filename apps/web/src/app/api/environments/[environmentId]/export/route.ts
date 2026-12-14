import { decryptSecret } from "@envcove/crypto";
import { eq, getDb, secrets } from "@envcove/db";
import { serializeEnv } from "@envcove/shared";
import { z } from "zod";
import { audit } from "@/lib/audit";
import { ownedEnvironment, requireUser } from "@/lib/authorization";
import { readRequestJson } from "@/lib/request-json";
import { rateLimit } from "@/lib/rate-limit";

export const POST = async (
  request: Request,
  { params }: { params: Promise<{ environmentId: string }> },
) => {
  const user = await requireUser().catch(() => null);
  if (!user) return Response.json({ error: "Entre para exportar." }, { status: 401 });
  if (!(await rateLimit(`export:${user.id}`, 10))) {
    return Response.json({ error: "Muitas exportações. Aguarde um minuto." }, { status: 429 });
  }

  const { environmentId } = await params;
  if (!z.uuid().safeParse(environmentId).success)
    return Response.json({ error: "Ambiente não encontrado." }, { status: 404 });
  const options = z.object({
    filename: z.string().max(100).regex(/^\.env(?:\.[a-zA-Z0-9_-]+)*$/),
  }).safeParse(await readRequestJson(request));
  if (!options.success) return Response.json({ error: "Nome de arquivo inválido." }, { status: 400 });

  const ownership = await ownedEnvironment(environmentId, user.id);
  if (!ownership) return Response.json({ error: "Ambiente não encontrado." }, { status: 404 });
  const rows = await getDb().select().from(secrets).where(eq(secrets.environmentId, environmentId)).orderBy(secrets.key);
  try {
    const content = serializeEnv(rows.map((row) => ({ key: row.key, value: decryptSecret(row) })));
    await audit({
      userId: user.id,
      projectId: ownership.project.id,
      environmentId,
      action: "secrets.exported",
      metadata: { count: String(rows.length) },
    });
    return new Response(content, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "content-disposition": `attachment; filename="${options.data.filename}"`,
        "cache-control": "private, no-store",
      },
    });
  } catch {
    return Response.json({ error: "Não foi possível exportar este ambiente." }, { status: 500 });
  }
};
