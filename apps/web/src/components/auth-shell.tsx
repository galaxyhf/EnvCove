import { NavigationLink } from "@/components/NavigationLink";
import { ArrowLeft } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { BlueprintSurface } from "@/components/BlueprintSurface";
import { Brand } from "@/components/Brand";

export const AuthShell = ({ mode }: { mode: "login" | "register" }) => {
  const login = mode === "login";

  return (
    <BlueprintSurface className="flex min-h-dvh flex-col">
      <header className="border-b bg-background">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <Brand />
          <NavigationLink prefetch href="/docs" className="inline-flex min-h-11 items-center rounded-sm text-sm text-muted-foreground hover:text-primary">Documentação</NavigationLink>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-9 sm:py-14">
        <div className="overflow-hidden rounded-xl border bg-card shadow-[0_24px_80px_-24px_#000]">
          <div className="border-b border-t-2 border-t-primary px-5 py-6 sm:px-9">
            <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">{login ? "Acesse seu cofre" : "Crie seu cofre"}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{login ? "Entre para gerenciar seus projetos e variáveis." : "Organize as variáveis de cada projeto e ambiente."}</p>
          </div>
          <div className="px-5 py-6 sm:px-9"><AuthForm mode={mode} /></div>
          <p className="border-t bg-background/45 px-5 py-4 text-sm text-muted-foreground sm:px-9">
            {login ? "Ainda não tem conta?" : "Já tem uma conta?"}{" "}
            <NavigationLink prefetch href={login ? "/register" : "/login"} className="font-medium text-primary underline-offset-4 hover:underline">{login ? "Criar conta" : "Entrar"}</NavigationLink>
          </p>
        </div>
        <NavigationLink prefetch href="/" className="mt-4 inline-flex min-h-11 w-fit items-center gap-2 rounded-sm text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft aria-hidden="true" className="size-4" /> Voltar ao início
        </NavigationLink>
      </main>
    </BlueprintSurface>
  );
};
