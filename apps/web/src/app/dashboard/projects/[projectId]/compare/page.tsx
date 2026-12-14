import { WorkspaceHeading } from "@/components/WorkspaceHeading";
import { NavigationLink } from "@/components/NavigationLink";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, Minus } from "lucide-react";
import {
  and,
  environments,
  eq,
  getDb,
  projects,
  secrets,
} from "@envcove/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/authorization";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [user, { projectId }] = await Promise.all([requireDashboardUser(), params]);
  const db = getDb();
  const owned = and(eq(projects.id, projectId), eq(projects.userId, user.id));
  const [[project], environmentRows, secretRows] = await db.batch([
    db.select({ id: projects.id, name: projects.name }).from(projects).where(owned).limit(1),
    db
      .select({ id: environments.id, name: environments.name })
      .from(environments)
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(owned)
      .orderBy(environments.name),
    db
      .select({ environmentId: secrets.environmentId, key: secrets.key })
      .from(secrets)
      .innerJoin(environments, eq(secrets.environmentId, environments.id))
      .innerJoin(projects, eq(environments.projectId, projects.id))
      .where(owned),
  ]);
  if (!project) notFound();

  const environmentsByKey = new Map<string, Set<string>>();
  for (const secret of secretRows) {
    const ids = environmentsByKey.get(secret.key) ?? new Set<string>();
    ids.add(secret.environmentId);
    environmentsByKey.set(secret.key, ids);
  }
  const keys = [...environmentsByKey.keys()].sort();
  const inconsistentCount = keys.filter((key) => environmentsByKey.get(key)?.size !== environmentRows.length).length;
  return (
    <div>
      <WorkspaceHeading
        context={<NavigationLink href={`/dashboard/projects/${project.id}`} className="inline-flex items-center gap-2 rounded-sm hover:text-primary"><ArrowLeft className="size-4" /> {project.name}</NavigationLink>}
        title="Comparar ambientes"
        description="Veja se cada chave está presente nos ambientes. Os valores permanecem ocultos."
      >
        {inconsistentCount > 0 && (
          <p className="flex items-center gap-2 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertTriangle className="size-4" />
            {inconsistentCount} {inconsistentCount === 1 ? "chave inconsistente" : "chaves inconsistentes"}
          </p>
        )}
      </WorkspaceHeading>

      {environmentRows.length < 2 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="font-medium">Crie ao menos dois ambientes</p>
            <p className="mt-1 text-sm text-muted-foreground">
              A comparação precisa de dois conjuntos de variáveis.
            </p>
            <Button className="mt-5" asChild>
              <NavigationLink href={`/dashboard/projects/${project.id}`}>
                Gerenciar ambientes
              </NavigationLink>
            </Button>
          </CardContent>
        </Card>
      ) : !keys.length ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="font-medium">Nenhuma variável para comparar</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Importe ou adicione variáveis em um dos ambientes.
            </p>
            <Button className="mt-5" asChild>
              <NavigationLink href={`/dashboard/projects/${project.id}`}>
                Adicionar variáveis
              </NavigationLink>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Check aria-hidden="true" className="size-4 text-primary" /> Chave presente</span>
              <span className="inline-flex items-center gap-1.5"><Minus aria-hidden="true" className="size-4 text-destructive" /> Chave ausente</span>
            </div>
            <div tabIndex={0} role="region" aria-label="Comparação de chaves por ambiente" className="relative max-w-full overflow-x-auto rounded-lg">
            <table className="w-full min-w-104 text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="sticky left-0 z-10 bg-card px-4 py-3 text-left font-medium">
                    Chave
                  </th>
                  {environmentRows.map((environment) => (
                    <th
                      key={environment.id}
                      className="min-w-28 px-4 py-3 text-center font-medium"
                    >
                      <NavigationLink
                        className="hover:underline"
                        href={`/dashboard/projects/${project.id}?env=${environment.id}`}
                      >
                        {environment.name}
                      </NavigationLink>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keys.map((key) => {
                  const presentIn = environmentsByKey.get(key);
                  const inconsistent = presentIn?.size !== environmentRows.length;
                  return (
                    <tr
                      key={key}
                      className={inconsistent ? "bg-destructive/5" : undefined}
                    >
                      <th className="sticky left-0 z-10 max-w-36 border-b bg-card px-4 wrap-anywhere py-3 text-left font-mono text-xs font-normal">
                        {key}
                      </th>
                      {environmentRows.map((environment) => {
                        const exists = presentIn?.has(environment.id);
                        return (
                          <td
                            key={environment.id}
                            className="border-b px-4 py-3 text-center"
                          >
                            <span className="relative inline-flex items-center gap-1.5">
                              {exists ? (
                                <Check className="size-4 text-primary" />
                              ) : (
                                <Minus className="size-4 text-destructive" />
                              )}
                              <span className="sr-only">
                                {exists ? "Presente" : "Ausente"}
                              </span>
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
