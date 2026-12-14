import { WorkspaceHeading } from "@/components/WorkspaceHeading";
import { NavigationLink } from "@/components/NavigationLink";
import { ArrowRight, FolderKanban } from "lucide-react";
import {
  countDistinct,
  desc,
  environments,
  eq,
  getDb,
  projects,
  secrets,
} from "@envcove/db";
import { requireDashboardUser } from "@/lib/authorization";
import { formatDate } from "@/lib/date-time";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectCreateDialog } from "@/components/project-create-dialog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = await requireDashboardUser();
  const rows = await getDb()
    .select({
      id: projects.id,
      name: projects.name,
      description: projects.description,
      updatedAt: projects.updatedAt,
      environments: countDistinct(environments.id),
      secrets: countDistinct(secrets.id),
    })
    .from(projects)
    .leftJoin(environments, eq(projects.id, environments.projectId))
    .leftJoin(secrets, eq(environments.id, secrets.environmentId))
    .where(eq(projects.userId, user.id))
    .groupBy(projects.id)
    .orderBy(desc(projects.updatedAt));
  return (
    <div>
      <WorkspaceHeading title="Projetos" description="Gerencie os ambientes e as variáveis de cada projeto.">
        {rows.length > 0 && <ProjectCreateDialog />}
      </WorkspaceHeading>
      {rows.length ? (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {rows.map((project) => (
            <li key={project.id}>
              <NavigationLink href={`/dashboard/projects/${project.id}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-4 outline-offset-[-3px] transition-colors hover:bg-accent/50 sm:px-5 lg:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] lg:gap-x-5">
                <span className="row-span-2 grid size-9 place-items-center rounded-md bg-accent text-primary lg:row-span-1">
                  <FolderKanban aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-semibold wrap-anywhere">{project.name}</h2>
                  {project.description && <p className="mt-1 line-clamp-2 text-sm wrap-anywhere text-muted-foreground">{project.description}</p>}
                </div>
                <span className="col-start-2 row-start-2 flex flex-wrap gap-x-2 text-xs text-muted-foreground lg:col-start-auto lg:row-start-auto">
                  <span>{project.environments} {project.environments === 1 ? "ambiente" : "ambientes"}</span>
                  <span>{project.secrets} {project.secrets === 1 ? "variável" : "variáveis"}</span>
                </span>
                <time dateTime={project.updatedAt.toISOString()} className="hidden text-xs text-muted-foreground lg:block">{formatDate(project.updatedAt)}</time>
                <ArrowRight aria-hidden="true" className="col-start-3 row-span-2 row-start-1 size-4 text-primary lg:col-start-auto lg:row-span-1 lg:row-start-auto" />
              </NavigationLink>
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <p className="font-medium">Nenhum projeto ainda</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Crie seu primeiro projeto para começar a gerenciar variáveis.
            </p>
            <div className="mt-5">
              <ProjectCreateDialog />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
