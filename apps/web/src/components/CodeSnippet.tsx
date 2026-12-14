"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CodeSnippetProps = {
  children: string;
  label?: string;
  language?: "pt" | "en";
  className?: string;
};

export const CodeSnippet = ({ children, label = "Terminal", language = "pt", className }: CodeSnippetProps) => {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const english = language === "en";
  const copyLabel = english ? "Copy" : "Copiar";
  const statusLabel = status === "copied"
    ? english ? "Copied to clipboard." : "Copiado para a área de transferência."
    : status === "failed"
      ? english ? "Copy failed. Select the code to copy it manually." : "Falha ao copiar. Selecione o código para copiar manualmente."
      : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <figure className={cn("dark min-w-0 rounded-lg border bg-background text-foreground", className)}>
      <figcaption className="flex items-center justify-between gap-2 rounded-t-lg border-b bg-card px-3 py-1.5 sm:px-4">
        <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted-foreground">
          <Terminal aria-hidden="true" className="size-4 shrink-0 text-primary" /> {label}
        </span>
        <Button type="button" variant="ghost" className="h-9 text-xs" onClick={() => void copy()}>
          {status === "copied" ? <Check /> : <Copy />}
          {copyLabel}
        </Button>
      </figcaption>
      <pre tabIndex={0} aria-label={label} className="overflow-x-auto rounded-b-lg px-4 py-4 font-mono text-xs leading-7 sm:text-sm">
        <code>{children}</code>
      </pre>
      <p role="status" className={status === "idle" ? "sr-only" : "border-t px-4 py-2 text-xs text-muted-foreground"}>{statusLabel}</p>
    </figure>
  );
};
