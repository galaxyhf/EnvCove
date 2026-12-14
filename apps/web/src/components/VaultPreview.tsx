"use client";

import { useState } from "react";
import { Braces, LockKeyhole, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

const demoEnvironments = [
  { name: "Desenvolvimento", slug: "development", keys: ["DATABASE_URL", "AUTH_SECRET", "DEBUG"] },
  { name: "Homologação", slug: "staging", keys: ["DATABASE_URL", "AUTH_SECRET", "STRIPE_SECRET_KEY"] },
  { name: "Produção", slug: "production", keys: ["DATABASE_URL", "AUTH_SECRET", "STRIPE_SECRET_KEY", "WEBHOOK_SECRET"] },
] as const;

export const VaultPreview = () => {
  const [selected, setSelected] = useState(0);
  const environment = demoEnvironments[selected];

  return (
    <figure className="landing-vault relative z-10 mx-auto w-full max-w-5xl text-left motion-safe:animate-[landing-vault-in_550ms_cubic-bezier(0.22,1,0.36,1)_both]">
      <div className="overflow-hidden rounded-xl border border-primary/35 bg-card shadow-[0_24px_80px_-28px_#000c]">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-3 py-3.5 sm:px-5">
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
            <Braces className="size-4 shrink-0 text-primary" aria-hidden="true" />
            storefront <span className="font-mono text-xs font-normal text-muted-foreground">/.env</span>
          </span>
          <span className="text-xs text-muted-foreground">Demonstração com dados fictícios</span>
        </div>
        <div role="group" aria-label="Escolher ambiente" className="flex flex-wrap gap-x-3 border-b bg-background/60 px-3 sm:gap-x-5 sm:px-5">
          {demoEnvironments.map(({ name, slug }, index) => (
            <button key={slug} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
              className={cn("min-h-11 border-b-2 px-1 text-xs transition-colors hover:text-primary sm:text-sm", selected === index ? "border-primary font-semibold text-primary" : "border-transparent text-muted-foreground")}>
              {name}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true" className="grid min-w-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <ul aria-label={`Variáveis de ${environment.name}`} className="min-h-44 divide-y px-3 sm:px-5">
            {environment.keys.map((key) => (
              <li key={key} className="flex min-h-11 items-center justify-between gap-2 py-2">
                <code className="text-xs wrap-anywhere sm:text-[13px]">{key}</code>
                <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                  <span className="sr-only">Valor oculto</span>
                  <span aria-hidden="true" className="text-[11px] tracking-widest">••••••</span>
                  <LockKeyhole aria-hidden="true" className="size-3" />
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t bg-background px-3 py-4 sm:border-t-0 sm:border-l sm:px-5">
            <p className="mb-3 flex items-center gap-2 text-xs text-muted-foreground"><Terminal aria-hidden="true" className="size-4 shrink-0 text-primary" /> CLI</p>
            <p className="flex gap-2 font-mono text-xs sm:text-[13px]">
              <span aria-hidden="true" className="text-primary">$</span><code className="wrap-anywhere">envcove pull --env {environment.slug}</code>
            </p>
            <p className="mt-3 font-mono text-xs text-muted-foreground">{environment.keys.length} variáveis preparadas para download</p>
          </div>
        </div>
      </div>
    </figure>
  );
};
