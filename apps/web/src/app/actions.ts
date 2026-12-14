"use server";

import { randomUUID } from "node:crypto";
import { encryptSecret } from "@envcove/crypto";
import {
  and,
  auditLogs,
  environments,
  eq,
  getDb,
  projects,
  secrets,
  secretVersions,
  sql,
} from "@envcove/db";
import {
  environmentSchema,
  parseEnv,
  projectSchema,
  secretSchema,
  type SecretInput,
} from "@envcove/shared";
import { revalidatePath } from "next/cache";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";
import {
  ownedEnvironment,
  ownedProject,
  requireUser,
} from "@/lib/authorization";

function slugify(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "project"
  );
}

export async function createProject(formData: FormData) {
  const user = await requireUser();
  const input = projectSchema.parse(Object.fromEntries(formData));
  const db = getDb();
  const baseSlug = slugify(input.name);
  let slug = baseSlug;
  let suffix = 2;

  while (
    (
      await db
        .select({ id: projects.id })
        .from(projects)
        .where(and(eq(projects.userId, user.id), eq(projects.slug, slug)))
        .limit(1)
    ).length
  ) {
    const suffixText = `-${suffix}`;
    slug = `${baseSlug.slice(0, 64 - suffixText.length)}${suffixText}`;
    suffix += 1;
  }

  const [project] = await db
    .insert(projects)
    .values({ userId: user.id, slug, ...input })
    .returning();
  await db
    .insert(environments)
    .values([
      {
        projectId: project.id,
        name: "Desenvolvimento",
        slug: "development",
        description: "Ambiente de desenvolvimento",
      },
      {
        projectId: project.id,
        name: "Produção",
        slug: "production",
        description: "Ambiente de produção",
      },
    ]);
  await audit({
    userId: user.id,
    projectId: project.id,
    action: "project.created",
    metadata: { name: project.name },
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
}

export async function createEnvironment(projectId: string, formData: FormData) {
  const user = await requireUser();
  if (!(await ownedProject(projectId, user.id))) throw new Error("NOT_FOUND");
  const input = environmentSchema.parse(Object.fromEntries(formData));
  const db = getDb();
  const baseSlug = slugify(input.name);
  let slug = baseSlug;
  let suffix = 2;

  while (
    (
      await db
        .select({ id: environments.id })
        .from(environments)
        .where(
          and(
            eq(environments.projectId, projectId),
            eq(environments.slug, slug),
          ),
        )
        .limit(1)
    ).length
  ) {
    const suffixText = `-${suffix}`;
    slug = `${baseSlug.slice(0, 64 - suffixText.length)}${suffixText}`;
    suffix += 1;
  }

  const [environment] = await db
    .insert(environments)
    .values({ projectId, slug, ...input })
    .returning();
  await audit({
    userId: user.id,
    projectId,
    environmentId: environment.id,
    action: "environment.created",
    metadata: { name: environment.name },
  });
  await db
    .update(projects)
    .set({ updatedAt: new Date() })
    .where(eq(projects.id, projectId));
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${projectId}`);
}

export async function deleteProject(projectId: string) {
  const user = await requireUser();
  const project = await ownedProject(projectId, user.id);
  if (!project) throw new Error("NOT_FOUND");

  await getDb()
    .delete(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)));
  await audit({
    userId: user.id,
    action: "project.deleted",
    metadata: { name: project.name },
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
}

const storeSecrets = async (
  userId: string,
  projectId: string,
  environmentId: string,
  inputs: SecretInput[],
) => {
  const values = inputs.map((input) => {
    const { encryptedValue, iv, authTag } = encryptSecret(input.value, { environmentId, key: input.key });
    return sql`(${randomUUID()}::uuid, ${input.key}::text, ${encryptedValue}::text, ${iv}::text, ${authTag}::text, ${input.description}::text)`;
  });
  await getDb().execute(sql`
    WITH input(id, key, encrypted_value, iv, auth_tag, description) AS (
      VALUES ${sql.join(values, sql`, `)}
    ), saved AS (
      INSERT INTO secrets (id, environment_id, key, encrypted_value, iv, auth_tag, description)
      SELECT id, ${environmentId}::uuid, key, encrypted_value, iv, auth_tag, description
      FROM input ORDER BY key
      ON CONFLICT (environment_id, key) DO UPDATE SET
        encrypted_value = excluded.encrypted_value, iv = excluded.iv,
        auth_tag = excluded.auth_tag, description = excluded.description, updated_at = now()
      RETURNING id, key, encrypted_value, iv, auth_tag
    ), history AS (
      INSERT INTO secret_versions (secret_id, encrypted_value, iv, auth_tag, created_by)
      SELECT id, encrypted_value, iv, auth_tag, ${userId}::uuid FROM saved
    ), activity AS (
      INSERT INTO audit_logs (user_id, project_id, environment_id, action, metadata)
      SELECT ${userId}::uuid, ${projectId}::uuid, ${environmentId}::uuid,
        CASE WHEN saved.id = input.id THEN 'secret.created' ELSE 'secret.updated' END,
        jsonb_build_object('key', saved.key)
      FROM saved JOIN input USING (key)
    )
    UPDATE projects SET updated_at = now() WHERE id = ${projectId}::uuid
  `);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${projectId}`);
};

export async function saveSecret(environmentId: string, formData: FormData) {
  const user = await requireUser();
  const ownership = await ownedEnvironment(environmentId, user.id);
  if (!ownership) throw new Error("NOT_FOUND");
  const input = secretSchema.parse(Object.fromEntries(formData));
  await storeSecrets(user.id, ownership.project.id, ownership.environment.id, [input]);
}

export async function restoreSecretVersion(versionId: string) {
  const user = await requireUser();
  const [row] = await getDb()
    .select({
      version: secretVersions,
      secret: secrets,
      environment: environments,
      project: projects,
    })
    .from(secretVersions)
    .innerJoin(secrets, eq(secretVersions.secretId, secrets.id))
    .innerJoin(environments, eq(secrets.environmentId, environments.id))
    .innerJoin(projects, eq(environments.projectId, projects.id))
    .where(and(eq(secretVersions.id, versionId), eq(projects.userId, user.id)))
    .limit(1);
  if (!row) throw new Error("NOT_FOUND");
  const restored = {
    encryptedValue: row.version.encryptedValue,
    iv: row.version.iv,
    authTag: row.version.authTag,
  };
  const db = getDb();
  const now = new Date();
  await db.batch([
    db.update(secrets).set({ ...restored, updatedAt: now }).where(eq(secrets.id, row.secret.id)),
    db.insert(secretVersions).values({ secretId: row.secret.id, ...restored, createdBy: user.id }),
    db.insert(auditLogs).values({
      userId: user.id,
      projectId: row.project.id,
      environmentId: row.environment.id,
      action: "secret.version_restored",
      metadata: { key: row.secret.key },
    }),
    db.update(projects).set({ updatedAt: now }).where(eq(projects.id, row.project.id)),
  ]);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${row.project.id}`);
}

export async function importSecrets(environmentId: string, formData: FormData) {
  const user = await requireUser();
  const ownership = await ownedEnvironment(environmentId, user.id);
  if (!ownership) throw new Error("NOT_FOUND");

  const file = formData.get("file");
  if (!(file instanceof File) || !file.name.startsWith(".env") ||
      file.size === 0 || file.size > 1024 * 1024) throw new Error("INVALID_ENV_FILE");
  if (!(await rateLimit(`import:${user.id}`, 10))) throw new Error("RATE_LIMIT");

  const variables = parseEnv(await file.text());
  if (!variables.length) throw new Error("EMPTY_ENV_FILE");
  if (variables.length > 1000) throw new Error("TOO_MANY_VARIABLES");
  const unique = new Map(variables.map((entry) => [entry.key, { ...entry, description: "Importada do .env" }]));
  await storeSecrets(user.id, ownership.project.id, ownership.environment.id, [...unique.values()]);
}

export async function deleteSecret(secretId: string) {
  const user = await requireUser();
  const [row] = await getDb()
    .select({ secret: secrets, environment: environments, project: projects })
    .from(secrets)
    .innerJoin(environments, eq(secrets.environmentId, environments.id))
    .innerJoin(projects, eq(environments.projectId, projects.id))
    .where(and(eq(secrets.id, secretId), eq(projects.userId, user.id)))
    .limit(1);
  if (!row) throw new Error("NOT_FOUND");
  await getDb().delete(secrets).where(eq(secrets.id, secretId));
  await audit({
    userId: user.id,
    projectId: row.project.id,
    environmentId: row.environment.id,
    action: "secret.deleted",
    metadata: { key: row.secret.key },
  });
  await getDb()
    .update(projects)
    .set({ updatedAt: new Date() })
    .where(eq(projects.id, row.project.id));
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${row.project.id}`);
}
