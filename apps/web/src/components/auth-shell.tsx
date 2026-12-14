import Link from "next/link";
import { ArrowLeft, Braces, LockKeyhole, Terminal } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/Brand";

export const AuthShell = ({ mode }: { mode: "login" | "register" }) => {
  const login = mode === "login";
  return (
    <main className="grid min-h-dvh bg-background text-foreground lg:grid-cols-[0.92fr_1.08fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-12">
        <Brand />
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-14">
          <Link href="/" className="mb-9 inline-flex w-fit items-center gap-2 rounded-sm text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Voltar ao início</Link>
          <h1 className="text-4xl font-semibold tracking-[-0.055em]">{login ? "Acesse seu cofre" : "Crie seu cofre"}</h1>
          <p className="mt-3 mb-8 text-sm leading-6 text-muted-foreground">{login ? "Entre para gerenciar seus projetos e variáveis." : "Cadastre-se para organizar variáveis por projeto e ambiente."}</p>
          <AuthForm mode={mode} />
          <p className="mt-7 border-t pt-6 text-sm text-muted-foreground">
            {login ? "Ainda não tem conta?" : "Já tem uma conta?"}{" "}
            <Link href={login ? "/register" : "/login"} className="font-medium text-primary underline-offset-4 hover:underline">{login ? "Criar conta" : "Entrar"}</Link>
          </p>
        </div>
      </div>
      <aside className="bg-public-surface hidden items-center justify-center border-l lg:flex lg:p-12">
        <div className="relative w-full max-w-lg rounded-xl border bg-card p-9 shadow-[0_12px_0_-5px_var(--background),0_12px_0_-4px_var(--border)] before:absolute before:top-0 before:left-5 before:h-0.5 before:w-14 before:bg-primary">
          <LockKeyhole className="mb-8 size-9 text-primary" aria-hidden="true" />
          <p className="max-w-[18ch] text-balance text-4xl font-semibold tracking-[-0.055em]">Suas variáveis, prontas para cada ambiente.</p>
          <div className="mt-8 divide-y rounded-md border bg-background">
            <div className="flex items-center gap-3 p-4 text-sm"><Braces className="size-4 text-primary" /> Variáveis criptografadas</div>
            <div className="flex items-center gap-3 p-4 text-sm"><Terminal className="size-4 text-primary" /> Acesso pelo terminal</div>
          </div>
          <Link href="/docs#seguranca" className="mt-6 inline-block text-sm text-primary hover:underline">Como o EnvCove protege os segredos</Link>
        </div>
      </aside>
    </main>
  );
};
