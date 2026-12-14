import { WorkspaceHeading } from "@/components/WorkspaceHeading";
import { NavigationLink } from "@/components/NavigationLink";
import {
  AlertTriangle,
  ArrowRight,
  Braces,
  FolderKanban,
  Layers3,
  TerminalSquare,
} from "lucide-react";
import {
  and,
  auditLogs,
  cliTokens,
  desc,
  environments,
  eq,
  getDb,
  isNull,
  projects,
  secrets,
} from "@envcove/db";
import { ProjectCreateDialog } from "@/components/project-create-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getAuditActionLabel } from "@/lib/audit-label";
import { formatDate } from "@/lib/date-time";
import { requireDashboardUser } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireDashboardUser();
  const db = getDb();
  const [projectRows, environmentRows, secretRows, unusedTokens, activity] = await db.batch([
    db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(eq(projects.userId, user.id))
      .orderBy(desc(projects.updatedAt)),
    db
      .select({
        id: environments.id,
        projectId: environments.projectId,
      })
      .from(environments)
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(eq(projects.userId, user.id)),
    db
      .select({
        environmentId: secrets.environmentId,
        key: secrets.key,
        description: secrets.description,
      })
      .from(secrets)
      .innerJoin(environments, eq(secrets.environmentId, environments.id))
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(eq(projects.userId, user.id)),
    db
      .select({ id: cliTokens.id, name: cliTokens.name })
      .from(cliTokens)
      .where(
        and(
          eq(cliTokens.userId, user.id),
          isNull(cliTokens.lastUsedAt),
          isNull(cliTokens.revokedAt),
        ),
      ),
    db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.userId, user.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(6),
  ]);

  const environmentCounts = new Map<string, number>();
  const projectByEnvironment = new Map<string, string>();
  for (const environment of environmentRows) {
    projectByEnvironment.set(environment.id, environment.projectId);
    environmentCounts.set(environment.projectId, (environmentCounts.get(environment.projectId) ?? 0) + 1);
  }

  const secretCounts = new Map<string, number>();
  const presenceByProject = new Map<string, Map<string, number>>();
  for (const secret of secretRows) {
    const projectId = projectByEnvironment.get(secret.environmentId);
    if (!projectId) continue;

    secretCounts.set(projectId, (secretCounts.get(projectId) ?? 0) + 1);
    const keyCounts = presenceByProject.get(projectId) ?? new Map<string, number>();
    keyCounts.set(secret.key, (keyCounts.get(secret.key) ?? 0) + 1);
    presenceByProject.set(projectId, keyCounts);
  }

  const projectSummaries = projectRows.slice(0, 5).map((project) => ({
    ...project,
    environmentCount: environmentCounts.get(project.id) ?? 0,
    secretCount: secretCounts.get(project.id) ?? 0,
  }));
  const inconsistentProjects = projectRows.flatMap((project) => {
    const totalEnvironments = environmentCounts.get(project.id) ?? 0;
    const keyCounts = presenceByProject.get(project.id);
    if (totalEnvironments < 2 || !keyCounts) return [];
    const count = [...keyCounts.values()].filter((presence) => presence < totalEnvironments).length;
    return count ? [{ project, count }] : [];
  });
  const variablesWithoutDescription = secretRows.filter(
    (secret) => !secret.description.trim(),
  );
  const attentionItems = [
    ...inconsistentProjects.map(({ project, count }) => ({
      href: `/dashboard/projects/${project.id}/compare`,
      title: project.name,
      detail: `${count} ${count === 1 ? "chave ausente" : "chaves ausentes"} entre os ambientes.`,
      icon: AlertTriangle,
    })),
    ...(variablesWithoutDescription.length ? [{
      href: "/dashboard/projects",
      title: "Variáveis sem descrição",
      detail: `${variablesWithoutDescription.length} ${variablesWithoutDescription.length === 1 ? "variável precisa" : "variáveis precisam"} de descrição.`,
      icon: Braces,
    }] : []),
    ...(unusedTokens.length ? [{
      href: "/dashboard/cli-tokens",
      title: "Tokens nunca usados",
      detail: `${unusedTokens.length} ${unusedTokens.length === 1 ? "token ainda não acessou" : "tokens ainda não acessaram"} a CLI.`,
      icon: TerminalSquare,
    }] : []),
  ];

  return (
    <>
      <WorkspaceHeading title="Visão geral" description="Acesse seus projetos e veja o que mudou no cofre.">
        {projectRows.length > 0 && <ProjectCreateDialog />}
      </WorkspaceHeading>

      {!projectRows.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center px-5 py-14 text-center sm:py-20">
            <FolderKanban aria-hidden="true" className="mb-4 size-7 text-primary" />
            <h2 className="text-xl font-semibold">Crie seu primeiro projeto</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Seu projeto já começa com dois ambientes, Desenvolvimento e Produção, prontos para receber variáveis.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <ProjectCreateDialog />
              <Button variant="outline" asChild><NavigationLink href="/dashboard/cli-tokens"><TerminalSquare /> Configurar CLI</NavigationLink></Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(17.5rem,0.5fr)] lg:gap-x-8 xl:gap-x-12">
          <div className="min-w-0 space-y-8">
            <section aria-labelledby="overview-projects">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <h2 id="overview-projects" className="text-xl font-semibold tracking-tight">Projetos recentes</h2>
                <NavigationLink href="/dashboard/projects" className="rounded-sm text-sm text-primary hover:underline">Ver todos os projetos</NavigationLink>
              </div>
              <div className="overflow-hidden rounded-xl border bg-card">
                <dl className="grid grid-cols-3 border-b bg-background">
                  {([
                    [FolderKanban, "Projetos", projectRows.length],
                    [Layers3, "Ambientes", environmentRows.length],
                    [Braces, "Variáveis", secretRows.length],
                  ] as const).map(([Icon, label, total]) => (
                    <div key={label} className="flex min-w-0 flex-col-reverse gap-x-2 border-r px-3 py-3 last:border-0 sm:flex-row sm:items-center sm:px-5">
                      <dt className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                        <Icon aria-hidden="true" className="hidden size-4 shrink-0 text-primary sm:block" /> {label}
                      </dt>
                      <dd className="text-base font-semibold tabular-nums">{total}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="divide-y">
                  {projectSummaries.map((project) => (
                    <li key={project.id}>
                      <NavigationLink href={`/dashboard/projects/${project.id}`} className="flex items-center gap-3 px-3 py-4 outline-offset-[-3px] hover:bg-accent/70 sm:px-5">
                        <span className="grid size-10 shrink-0 place-items-center rounded-md border bg-background text-primary">
                          <FolderKanban aria-hidden="true" className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold wrap-anywhere">{project.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {project.environmentCount} {project.environmentCount === 1 ? "ambiente" : "ambientes"} · {project.secretCount} {project.secretCount === 1 ? "variável" : "variáveis"}
                          </p>
                        </div>
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                      </NavigationLink>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
            <section aria-labelledby="overview-attention">
              <h2 id="overview-attention" className="mb-3 text-xl font-semibold tracking-tight">Pendências</h2>
              {attentionItems.length ? (
                <ul className="divide-y border-y">
                  {attentionItems.map(({ href, title, detail, icon: Icon }) => (
                    <li key={href}>
                      <NavigationLink href={href} className="flex items-start gap-3 rounded-sm px-2 py-3.5 hover:bg-accent/70">
                        <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium wrap-anywhere">{title}</p>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
                        </div>
                      </NavigationLink>
                    </li>
                  ))}
                </ul>
              ) : <p className="border-y py-4 text-sm text-muted-foreground">Nenhuma pendência no cofre.</p>}
            </section>
          </div>
          <section aria-labelledby="overview-activity" className="min-w-0 border-t pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 xl:pl-10">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="overview-activity" className="text-xl font-semibold tracking-tight">Atividade recente</h2>
              <NavigationLink href="/dashboard/activity" className="rounded-sm text-sm text-primary hover:underline">Ver histórico</NavigationLink>
            </div>
            {activity.length ? (
              <ol className="ml-1 border-l">
                {activity.map((item) => {
                  const href = item.projectId
                    ? `/dashboard/projects/${item.projectId}${item.environmentId ? `?env=${item.environmentId}` : ""}`
                    : "/dashboard/activity";

                  return (
                    <li key={item.id} className="relative pb-2 pl-3 before:absolute before:top-3.5 before:-left-1 before:size-2 before:rounded-full before:border before:border-primary before:bg-background">
                      <NavigationLink href={href} className="block rounded-md px-2 py-2 hover:bg-accent/70">
                        <time dateTime={item.createdAt.toISOString()} className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</time>
                        <p className="mt-1 text-sm font-medium">{getAuditActionLabel(item.action)}</p>
                        <p className="mt-1 text-xs wrap-anywhere text-muted-foreground">{Object.values(item.metadata).join(" · ") || "Espaço de trabalho"}</p>
                      </NavigationLink>
                    </li>
                  );
                })}
              </ol>
            ) : <p className="text-sm text-muted-foreground">Nenhum evento registrado ainda.</p>}
          </section>
        </div>
      )}
    </>
  );
}
