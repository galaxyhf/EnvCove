"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const ActivityFilterSubmit = () => {
  const { pending } = useFormStatus();

  return (
    <div className="inline-flex">
      <Button type="submit" disabled={pending} aria-busy={pending}>
        {pending && <Spinner />}
        {pending ? "Aplicando filtros…" : "Aplicar filtros"}
      </Button>
      <span role="status" className="sr-only">
        {pending ? "Carregando resultados da atividade…" : ""}
      </span>
    </div>
  );
};
