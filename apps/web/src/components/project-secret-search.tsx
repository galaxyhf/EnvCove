"use client";

import type { ReactNode } from "react";
import { memo, useMemo, useState } from "react";
import { Braces, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { type SecretListItem, SecretRow } from "@/components/secret-row";

const MemoizedSecretRow = memo(SecretRow);

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function ProjectSecretSearch({
  secrets,
  environmentId,
  children,
  emptyActions,
}: {
  secrets: SecretListItem[];
  environmentId: string;
  children: ReactNode;
  emptyActions?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const searchIndex = useMemo(
    () => secrets.map((secret) => ({ secret, label: normalizeSearch(`${secret.key} ${secret.description}`) })),
    [secrets],
  );
  const normalizedQuery = normalizeSearch(query.trim());
  const filteredSecrets = normalizedQuery
    ? searchIndex.filter(({ label }) => label.includes(normalizedQuery)).map(({ secret }) => secret)
    : secrets;
  if (!secrets.length) {
    return (
      <div className="flex flex-col items-center px-5 py-16 text-center">
        <Braces aria-hidden="true" className="mb-5 size-7 text-primary" />
        <h2 className="font-semibold">Nenhuma variável neste ambiente</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Importe um arquivo .env ou adicione a primeira variável manualmente.
        </p>
        {emptyActions && <div className="mt-5 flex flex-wrap justify-center gap-2">{emptyActions}</div>}
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 border-b bg-muted/35 p-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 bg-card pl-9"
            placeholder="Buscar chaves"
            aria-label="Buscar chaves"
            autoComplete="off"
          />
        </div>
        {children}
      </div>
      {filteredSecrets.length ? (
        filteredSecrets.map((secret) => (
          <MemoizedSecretRow
            key={secret.id}
            secret={secret}
            environmentId={environmentId}
          />
        ))
      ) : (
        <p role="status" className="px-5 py-20 text-center text-sm text-muted-foreground">
          Nenhuma variável corresponde à busca.
        </p>
      )}
    </>
  );
}
