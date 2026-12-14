import Form from "next/form";
import { ActivityFilterSubmit } from "@/components/ActivityFilterSubmit";
import { WorkspaceHeading } from "@/components/WorkspaceHeading";
import { NavigationLink } from "@/components/NavigationLink";
import { ChevronDownIcon } from "lucide-react";
import {
  and,
  auditLogs,
  desc,
  environments,
  eq,
  getDb,
  gte,
  lte,
  projects,
  sql,
} from "@envcove/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { actionLabels, getAuditActionLabel } from "@/lib/audit-label";
import { requireDashboardUser } from "@/lib/authorization";
import { formatDateTime, parseDateInAppTimeZone } from "@/lib/date-time";

export const dynamic = "force-dynamic";

function getAuditHref(item: {
  action: string;
  projectId: string | null;
  environmentId: string | null;
}) {
  if (item.projectId) {
    return `/dashboard/projects/${item.projectId}${item.environmentId ? `?env=${item.environmentId}` : ""}`;
  }
  if (item.action.startsWith("cli_token.")) return "/dashboard/cli-tokens";
  if (item.action.startsWith("account.")) return "/dashboard/settings";
  if (item.action.startsWith("project.")) return "/dashboard/projects";
  return "/dashboard";
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    project?: string;
    environment?: string;
    action?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const [user, query] = await Promise.all([requireDashboardUser(), searchParams]);
  const db = getDb();
  const owned = eq(projects.userId, user.id);
  const conditions = [eq(auditLogs.userId, user.id)];
  if (typeof query.project === "string" && query.project) {
    const selected = db.select({ id: projects.id }).from(projects)
      .where(and(owned, eq(sql`${projects.id}::text`, query.project)));
    conditions.push(sql`(not exists (${selected}) or ${auditLogs.projectId}::text = ${query.project})`);
  }
  if (typeof query.environment === "string" && query.environment) {
    const selected = db.select({ id: environments.id }).from(environments)
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(and(owned, eq(sql`${environments.id}::text`, query.environment)));
    conditions.push(sql`(not exists (${selected}) or ${auditLogs.environmentId}::text = ${query.environment})`);
  }
  if (query.action && actionLabels[query.action])
    conditions.push(eq(auditLogs.action, query.action));
  const from = parseDateInAppTimeZone(query.from);
  const to = parseDateInAppTimeZone(query.to, true);
  if (from) conditions.push(gte(auditLogs.createdAt, from));
  if (to) conditions.push(lte(auditLogs.createdAt, to));

  const [projectRows, environmentRows, rows] = await db.batch([
    db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(owned)
      .orderBy(projects.name),
    db
      .select({
        id: environments.id,
        name: environments.name,
        projectId: environments.projectId,
        projectName: projects.name,
      })
      .from(environments)
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(owned)
      .orderBy(projects.name, environments.name),
    db
      .select()
      .from(auditLogs)
      .where(and(...conditions))
      .orderBy(desc(auditLogs.createdAt))
      .limit(200),
  ]);
  const filtersKey = [
    query.project,
    query.environment,
    query.action,
    query.from,
    query.to,
  ].join(":");

  return (
    <div>
      <WorkspaceHeading title="Atividade" description="Filtre até 200 eventos recentes e abra o recurso relacionado." />

      <Card className="mb-6">
        <CardContent>
          <h2 className="mb-4 font-semibold">Filtros</h2>
          <Form action="/dashboard/activity" scroll={false}
            key={filtersKey}
            className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-[repeat(3,minmax(0,1fr))_minmax(9rem,auto)_minmax(9rem,auto)]"
          >
            <div className="space-y-2">
              <Label htmlFor="audit-project">Projeto</Label>
              <div className="relative">
                <select
                  id="audit-project"
                  name="project"
                  defaultValue={query.project ?? ""}
                  className="h-9 w-full appearance-none rounded-lg border border-input bg-background py-0 pr-10 pl-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Todos</option>
                  {projectRows.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="audit-environment">Ambiente</Label>
              <div className="relative">
                <select
                  id="audit-environment"
                  name="environment"
                  defaultValue={query.environment ?? ""}
                  className="h-9 w-full appearance-none rounded-lg border border-input bg-background py-0 pr-10 pl-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Todos</option>
                  {environmentRows.map((environment) => (
                    <option key={environment.id} value={environment.id}>
                      {environment.projectName} · {environment.name}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="audit-action">Ação</Label>
              <div className="relative">
                <select
                  id="audit-action"
                  name="action"
                  defaultValue={query.action ?? ""}
                  className="h-9 w-full appearance-none rounded-lg border border-input bg-background py-0 pr-10 pl-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Todas</option>
                  {Object.entries(actionLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="audit-from">De</Label>
              <Input
                id="audit-from"
                name="from"
                type="date"
                defaultValue={query.from ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="audit-to">Até</Label>
              <Input
                id="audit-to"
                name="to"
                type="date"
                defaultValue={query.to ?? ""}
              />
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2 2xl:col-span-5">
              <ActivityFilterSubmit />
              <Button variant="outline" asChild>
                <NavigationLink href="/dashboard/activity" scroll={false} pendingLabel="Limpando filtros…">Limpar filtros</NavigationLink>
              </Button>
            </div>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between gap-3 border-b px-4 pb-3">
            <h2 className="font-semibold">Eventos</h2>
            <span className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">{rows.length} {rows.length === 1 ? "resultado" : "resultados"}</span>
          </div>
          {rows.length ? (
            rows.map((item) => (
              <NavigationLink
                key={item.id}
                href={getAuditHref(item)}
                className="flex flex-col gap-2 border-b p-4 last:border-0 hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium">
                    {getAuditActionLabel(item.action)}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {Object.values(item.metadata).join(" / ") ||
                      "Espaço de trabalho"}
                  </p>
                </div>
                <time className="shrink-0 text-xs text-muted-foreground">
                  {formatDateTime(item.createdAt)}
                </time>
              </NavigationLink>
            ))
          ) : (
            <div className="px-4 py-16 text-center">
              <p className="font-medium">Nenhum evento encontrado</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Ajuste ou limpe os filtros para ampliar a busca.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
