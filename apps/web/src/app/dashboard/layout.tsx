import Link from "next/link";
import { DashboardNav } from "@/components/dashboard-nav";
import { requireDashboardUser } from "@/lib/authorization";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireDashboardUser();
  return (
    <div className="min-h-screen">
      <a href="#workspace" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:p-3">Ir para o conteúdo</a>
      <DashboardNav name={user.name} />
      <main id="workspace" className="dashboard-content min-w-0 md:pl-56 xl:pl-64">
        <div className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b bg-background px-8 text-sm md:flex xl:px-12">
          <span className="text-muted-foreground">Espaço de trabalho</span>
          <Link href="/docs" className="font-medium text-primary hover:underline">Documentação da CLI</Link>
        </div>
        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-10 xl:px-12">{children}</div>
      </main>
    </div>
  );
}
