import { WorkspaceHeading } from "@/components/WorkspaceHeading";
import { NavigationLink } from "@/components/NavigationLink";
import { notFound } from "next/navigation";
import { ArrowLeft, GitCompareArrows, Layers3 } from "lucide-react";
import {
  and,
  desc,
  environments,
  eq,
  getDb,
  inArray,
  projects,
  secrets,
  secretVersions,
  sql,
} from "@envcove/db";
import { requireDashboardUser } from "@/lib/authorization";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EnvironmentCreateDialog } from "@/components/environment-create-dialog";
import { EnvironmentExportDialog } from "@/components/environment-export-dialog";
import { EnvironmentImportDialog } from "@/components/environment-import-dialog";
import { ProjectDeleteDialog } from "@/components/resource-delete-dialogs";
import { ProjectSecretSearch } from "@/components/project-secret-search";
import { SecretCreateDialog } from "@/components/secret-create-dialog";
import { SecretListItem } from "@/components/secret-row";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ env?: string }>;
}) {
  const [user, { projectId }, query] = await Promise.all([requireDashboardUser(), params, searchParams]);
  const db = getDb();
  const requestedEnv = typeof query.env === "string" && query.env.length <= 64 ? query.env : "";
  const owned = and(eq(projects.id, projectId), eq(projects.userId, user.id));
  const selectedEnvironment = db
    .select({ id: environments.id })
    .from(environments)
    .innerJoin(projects, eq(environments.projectId, projects.id))
    .where(owned)
    .orderBy(
      sql`case when ${environments.id}::text = ${requestedEnv} or ${environments.slug} = ${requestedEnv} then 0 else 1 end`,
      environments.name,
      environments.id,
    )
    .limit(1);

  const [[project], envs, secretRows, versions] = await db.batch([
    db.select({ name: projects.name, description: projects.description }).from(projects).where(owned).limit(1),
    db
      .select({ id: environments.id, name: environments.name, slug: environments.slug })
      .from(environments)
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(owned)
      .orderBy(environments.name, environments.id),
    db
      .select({ id: secrets.id, environmentId: secrets.environmentId, key: secrets.key, description: secrets.description, updatedAt: secrets.updatedAt })
      .from(secrets)
      .where(inArray(secrets.environmentId, selectedEnvironment))
      .orderBy(secrets.key),
    db
      .select({ secretId: secretVersions.secretId, createdAt: secretVersions.createdAt })
      .from(secretVersions)
      .innerJoin(secrets, eq(secretVersions.secretId, secrets.id))
      .where(inArray(secrets.environmentId, selectedEnvironment))
      .orderBy(desc(secretVersions.createdAt)),
  ]);
  if (!project) notFound();

  const selected = envs.find((environment) => environment.id === requestedEnv || environment.slug === requestedEnv) ?? envs[0];
  const historyBySecret = new Map<string, string[]>();
  for (const version of versions) {
    const dates = historyBySecret.get(version.secretId) ?? [];
    dates.push(version.createdAt.toISOString());
    historyBySecret.set(version.secretId, dates);
  }

  const list: SecretListItem[] = secretRows
    .filter((secret) => secret.environmentId === selected?.id)
    .map(({ id, key, description, updatedAt }) => ({
      id,
      key,
      description,
      updatedAt: updatedAt.toISOString(),
      versions: historyBySecret.get(id) ?? [],
    }));
  return (
    <div>
      <WorkspaceHeading
        title={project.name}
        description={project.description || undefined}
        context={<NavigationLink href="/dashboard/projects" className="inline-flex items-center gap-2 rounded-sm hover:text-primary"><ArrowLeft aria-hidden="true" className="size-4" /> Projetos</NavigationLink>}
      >
        <Button variant="outline" asChild>
          <NavigationLink href={`/dashboard/projects/${projectId}/compare`}>
            <GitCompareArrows />
            Comparar ambientes
          </NavigationLink>
        </Button>
        {envs.length > 0 && <EnvironmentCreateDialog projectId={projectId} />}
        <ProjectDeleteDialog projectId={projectId} projectName={project.name} />
      </WorkspaceHeading>
      <div className={selected ? "grid min-w-0 gap-4 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6" : undefined}>
        {selected && <nav className="flex min-w-0 gap-1 overflow-x-auto rounded-lg border bg-card p-1 lg:sticky lg:top-36 lg:grid lg:p-2" aria-label="Ambientes">
          <p className="hidden px-3 pt-1 pb-2 text-sm font-semibold lg:block">Ambientes</p>
          {envs.map((e) => (
            <NavigationLink
              key={e.id}
              href={`?env=${e.id}`}
              scroll={false}
              pendingLabel="Carregando ambiente…"
              aria-current={selected.id === e.id ? "page" : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm transition-colors ${selected.id === e.id ? "bg-accent font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
            >
              <Layers3 aria-hidden="true" className="size-4" /> {e.name}
            </NavigationLink>
          ))}
        </nav>}
        {selected ? (
          <Card className="gap-0 py-0">
            <CardContent className="p-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 sm:px-5">
                <h2 className="font-semibold">Variáveis de {selected.name}</h2>
                <span className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">{list.length} {list.length === 1 ? "variável" : "variáveis"}</span>
              </div>
              <ProjectSecretSearch
                key={selected.id}
                secrets={list}
                environmentId={selected.id}
                emptyActions={
                  <>
                    <EnvironmentImportDialog environmentId={selected.id} />
                    <SecretCreateDialog environmentId={selected.id} />
                  </>
                }
              >
                <div className="flex flex-wrap gap-2">
                  <EnvironmentExportDialog environmentId={selected.id} />
                  <EnvironmentImportDialog environmentId={selected.id} />
                  <SecretCreateDialog environmentId={selected.id} />
                </div>
              </ProjectSecretSearch>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center py-16 text-center">
              <p className="font-medium">Nenhum ambiente ainda</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Crie um ambiente para importar ou cadastrar variáveis.
              </p>
              <div className="mt-5">
                <EnvironmentCreateDialog projectId={projectId} />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
