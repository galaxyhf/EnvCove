"use client";

import type { ComponentProps } from "react";
import Link, { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

type NavigationLinkProps = ComponentProps<typeof Link> & { pendingLabel?: string };

const NavigationStatus = ({ label }: { label: string }) => {
  const { pending } = useLinkStatus();

  return (
    <span role="status" className="pointer-events-none absolute inset-x-1 bottom-0">
      {pending && (
        <>
          <span aria-hidden="true" className="absolute inset-x-1 bottom-px h-[3px] rounded-full bg-current motion-safe:animate-pulse" />
          <span className="sr-only">{label}</span>
        </>
      )}
    </span>
  );
};

export const NavigationLink = ({ children, className, pendingLabel = "Abrindo página…", ...props }: NavigationLinkProps) => (
  <Link {...props} className={cn("relative", className)}>
    {children}
    <NavigationStatus label={pendingLabel} />
  </Link>
);
