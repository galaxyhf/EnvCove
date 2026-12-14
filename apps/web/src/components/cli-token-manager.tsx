"use client";
import { NavigationLink } from "@/components/NavigationLink";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import {
  ArrowUpRight,
  Copy,
  Plus,
  TerminalSquare,
  Trash2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodeSnippet } from "@/components/CodeSnippet";
import { WorkspaceHeading } from "@/components/WorkspaceHeading";
import { formatDate } from "@/lib/date-time";
type Token = {
  id: string;
  name: string;
  tokenPrefix: string;
  expiresAt: string | null;
  expired: boolean;
  lastUsedAt: string | null;
};
export function CliTokenManager({ tokens }: { tokens: Token[] }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [copyPending, setCopyPending] = useState(false);
  const [tokenToRevoke, setTokenToRevoke] = useState<Token | null>(null);
  const [revokeError, setRevokeError] = useState("");
  const [revokePending, setRevokePending] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    if (pending) return;
    setOpen(nextOpen);
    setCreated(null);
    setError("");
  }
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || refreshing) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const r = await fetch("/api/cli-tokens", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: data.get("name") }),
      });
      const result = await r.json();
      if (!r.ok) {
        setError("Não foi possível criar o token. Verifique o nome.");
        return;
      }
      setCreated(result.token);
      startRefresh(() => router.refresh());
    } catch {
      setError("Não foi possível criar o token. Tente novamente.");
    } finally {
      setPending(false);
    }
  }
  async function revoke() {
    if (!tokenToRevoke || revokePending || refreshing) return;

    setRevokePending(true);
    setRevokeError("");
    try {
      const response = await fetch("/api/cli-tokens", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: tokenToRevoke.id }),
      });

      if (!response.ok) {
        setRevokeError("Não foi possível revogar o token. Tente novamente.");
        return;
      }

      setTokenToRevoke(null);
      startRefresh(() => router.refresh());
    } catch {
      setRevokeError("Não foi possível revogar o token. Tente novamente.");
    } finally {
      setRevokePending(false);
    }
  }
  return (
    <div>
      <WorkspaceHeading
        title="Tokens da CLI"
        description="Crie e revogue os tokens que dão acesso aos seus projetos pelo terminal."
      >
        <Button variant="outline" asChild>
          <NavigationLink prefetch href="/docs#login-cli">Guia da CLI <ArrowUpRight /></NavigationLink>
        </Button>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button>
              <Plus />
              Novo token
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {created ? "Copie seu token" : "Criar token da CLI"}
              </DialogTitle>
              <DialogDescription>
                {created
                  ? "Ele será exibido uma única vez. Guarde-o com segurança."
                  : "Identifique o dispositivo ou pipeline. O token expira em 90 dias."}
              </DialogDescription>
            </DialogHeader>
            {created ? (
              <div className="grid gap-3">
                <code className="rounded-lg border bg-background p-3 text-xs text-primary wrap-anywhere" aria-label="Token criado">
                  {created}
                </code>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button
                  size="sm"
                  className="justify-self-end"
                  disabled={copyPending}
                  aria-busy={copyPending}
                  onClick={async () => {
                    setCopyPending(true);
                    setError("");
                    try {
                      await navigator.clipboard.writeText(created);
                      handleOpenChange(false);
                    } catch {
                      setError("Não foi possível copiar. Selecione o token e copie manualmente.");
                    } finally {
                      setCopyPending(false);
                    }
                  }}
                >
                  {copyPending ? <Spinner /> : <Copy />}
                  {copyPending ? "Copiando..." : "Copiar e fechar"}
                </Button>
              </div>
            ) : (
              <form onSubmit={create} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="token-name">
                    Nome{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only"> (obrigatório)</span>
                  </Label>
                  <Input
                    id="token-name"
                    name="name"
                    placeholder="Notebook pessoal"
                    required
                  />
                </div>
                {error ? (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                ) : null}
                <Button
                  className="w-full"
                  disabled={pending || refreshing}
                  aria-busy={pending}
                >
                  {pending ? <Spinner /> : null}
                  {pending ? "Gerando..." : "Gerar"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </WorkspaceHeading>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(15rem,1fr)] xl:items-start">
        <section className="min-w-0 rounded-xl border bg-card" aria-labelledby="token-list-title">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5">
            <h2 id="token-list-title" className="font-semibold">Tokens emitidos</h2>
            <span role="status" className="inline-flex items-center gap-2 text-xs text-muted-foreground [&_svg]:size-3.5">
              {refreshing && <><Spinner /> Atualizando lista de tokens…</>}
            </span>
          </div>
          {tokens.length ? (
            <ul className="divide-y">
              {tokens.map((token) => (
                  <li key={token.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 px-4 py-4 sm:px-5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold wrap-anywhere">{token.name}</p>
                      <p className="mt-1 font-mono text-xs text-muted-foreground">{token.tokenPrefix}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="row-span-2 text-muted-foreground hover:text-destructive"
                      disabled={refreshing}
                      aria-label={`Revogar token ${token.name}`}
                      onClick={() => {
                        setRevokeError("");
                        setTokenToRevoke(token);
                      }}
                    >
                      <Trash2 />
                    </Button>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{token.lastUsedAt ? `Último uso em ${formatDate(new Date(token.lastUsedAt))}` : "Nunca usado"}</span>
                      <span className={token.expired ? "text-destructive" : undefined}>
                        {token.expiresAt ? `${token.expired ? "Expirou em" : "Expira em"} ${formatDate(new Date(token.expiresAt))}` : "Sem expiração definida"}
                      </span>
                    </div>
                  </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-12 text-center">
              <TerminalSquare aria-hidden="true" className="mx-auto mb-3 size-6 text-primary" />
              <p className="font-medium">Nenhum token emitido</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Use Novo token para conectar a CLI a esta conta.
              </p>
            </div>
          )}
        </section>
        <aside className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
          <h2 className="font-semibold">Conectar o terminal</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Instale a CLI e cole o token quando o login pedir.</p>
          <CodeSnippet className="mt-4">{`npm install -g envcove
envcove login --url https://envcove.site
envcove whoami`}</CodeSnippet>
        </aside>
      </div>
      <AlertDialog
        open={Boolean(tokenToRevoke)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !revokePending) setTokenToRevoke(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Revogar token {tokenToRevoke?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Este token perderá imediatamente o acesso à CLI. Esta ação não
              pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {revokeError ? (
            <p className="text-sm text-destructive" role="alert">
              {revokeError}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revokePending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={revokePending}
              aria-busy={revokePending}
              onClick={(event) => {
                event.preventDefault();
                void revoke();
              }}
            >
              {revokePending ? <Spinner /> : null}
              {revokePending ? "Revogando..." : "Revogar token"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
