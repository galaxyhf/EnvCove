"use client";

import { useState } from "react";
import { NavigationLink } from "@/components/NavigationLink";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Activity, BookOpen, FolderKanban, Gauge, LogOut, Menu, Settings, TerminalSquare } from "lucide-react";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const links = [
  ["/dashboard", "Visão geral", Gauge],
  ["/dashboard/projects", "Projetos", FolderKanban],
  ["/dashboard/activity", "Atividade", Activity],
  ["/dashboard/cli-tokens", "Tokens da CLI", TerminalSquare],
  ["/dashboard/settings", "Configurações", Settings],
] as const;

const WorkspaceLinks = ({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) => {
  const path = usePathname();

  return (
    <nav aria-label="Espaço de trabalho" className={mobile ? "flex-1 space-y-1 overflow-y-auto p-3" : "flex min-h-14 items-stretch gap-4 xl:gap-6"}>
      {links.map(([href, label, Icon]) => {
        const active = path === href || (href !== "/dashboard" && path.startsWith(`${href}/`));

        return (
          <NavigationLink key={href} href={href} onClick={onNavigate} aria-current={path === href ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-2 whitespace-nowrap text-sm transition-colors hover:text-primary",
              mobile ? "rounded-md px-3 hover:bg-sidebar-accent" : "border-b-2 border-transparent",
              active ? (mobile ? "bg-sidebar-accent font-semibold text-primary" : "border-primary font-semibold text-primary") : "text-muted-foreground",
            )}>
            <Icon aria-hidden="true" className="size-4 shrink-0" /> {label}
          </NavigationLink>
        );
      })}
      {mobile && <NavigationLink prefetch href="/docs" onClick={onNavigate} className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-primary">
        <BookOpen aria-hidden="true" className="size-4" /> Documentação da CLI
      </NavigationLink>}
    </nav>
  );
};

export const DashboardNav = ({ name }: { name?: string | null }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/account/session", { method: "DELETE" });
      await signOut({ callbackUrl: "/" });
    } catch {
      setSigningOut(false);
    }
  };

  const logout = (
    <Button variant="ghost" className="min-h-10 justify-start" disabled={signingOut} aria-busy={signingOut} onClick={() => void handleSignOut()}>
      {signingOut ? <Spinner /> : <LogOut />}
      {signingOut ? "Saindo..." : "Sair"}
    </Button>
  );

  return (
    <header className="sticky top-0 z-20 border-b bg-sidebar">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8 xl:px-10">
        <Brand href="/dashboard" />
        <div className="hidden min-w-0 items-center gap-3 lg:flex">
          <span className="max-w-40 truncate text-sm text-muted-foreground">{name || "Usuário"}</span>
          {logout}
        </div>
        <div className="lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" className="size-11" aria-label="Abrir navegação"><Menu /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col gap-0 bg-sidebar p-0">
              <SheetHeader className="border-b px-5 py-4">
                <SheetTitle>Espaço de trabalho</SheetTitle>
                <SheetDescription className="truncate">{name || "Usuário"}</SheetDescription>
              </SheetHeader>
              <WorkspaceLinks mobile onNavigate={() => setMenuOpen(false)} />
              <div className="border-t p-3">{logout}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="hidden border-t lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-8 xl:px-10">
          <WorkspaceLinks />
          <NavigationLink prefetch href="/docs" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-primary">
            <BookOpen aria-hidden="true" className="size-4" /> Documentação da CLI
          </NavigationLink>
        </div>
      </div>
    </header>
  );
};
