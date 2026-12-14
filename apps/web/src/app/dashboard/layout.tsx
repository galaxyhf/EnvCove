import { DashboardNav } from "@/components/dashboard-nav";
import { requireDashboardUser } from "@/lib/authorization";

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const user = await requireDashboardUser();

  return (
    <div className="min-h-screen">
      <a href="#workspace" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:p-3">Ir para o conteúdo</a>
      <DashboardNav name={user.name} />
      <main id="workspace" className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10 xl:px-10">
        {children}
      </main>
    </div>
  );
};

export default Layout;
