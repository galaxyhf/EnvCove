"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Activity,
  BookOpen,
  FolderKanban,
  Gauge,
  LogOut,
  Menu,
  Settings,
  TerminalSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Brand } from "@/components/Brand";
import { cn } from "@/lib/utils";
const links = [
  ["/dashboard", "Visão geral", Gauge],
  ["/dashboard/projects", "Projetos", FolderKanban],
  ["/dashboard/activity", "Atividade", Activity],
  ["/dashboard/cli-tokens", "Tokens da CLI", TerminalSquare],
  ["/dashboard/settings", "Configurações", Settings],
] as const;
function Nav({ name, onNavigate }: { name?: string | null; onNavigate?: () => void }) {
  const path = usePathname();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/account/session", { method: "DELETE" });
      await signOut({ callbackUrl: "/" });
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b px-5"><Brand href="/dashboard" /></div>
      <nav aria-label="Espaço de trabalho" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {links.map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={path === href ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
              path === href || (href !== "/dashboard" && path.startsWith(`${href}/`))
                ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                : "",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
        <Link href="/docs" onClick={onNavigate} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground md:hidden">
          <BookOpen className="size-4" /> Documentação da CLI
        </Link>
      </nav>
      <div className="border-t p-3">
        <div className="mb-2 flex items-center gap-3 px-3 py-2">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-semibold text-primary">{(name || "U").charAt(0).toUpperCase()}</span>
          <p className="truncate text-sm">{name || "Usuário"}</p>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start"
          disabled={signingOut}
          aria-busy={signingOut}
          onClick={() => void handleSignOut()}
        >
          {signingOut ? <Spinner /> : <LogOut />}
          {signingOut ? "Saindo..." : "Sair"}
        </Button>
      </div>
    </div>
  );
}
export function DashboardNav({ name }: { name?: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-56 border-r bg-sidebar md:block xl:w-64">
        <Nav name={name} />
      </aside>
      <div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:hidden">
        <Brand href="/dashboard" />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button size="icon" variant="ghost" className="size-11" aria-label="Abrir navegação">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-sidebar p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription>Navegação</SheetDescription>
            </SheetHeader>
            <Nav name={name} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
