import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const BlueprintSurface = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("relative isolate overflow-hidden bg-public-surface before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(to_right,#a2b5d310_1px,transparent_1px),linear-gradient(to_bottom,#a2b5d310_1px,transparent_1px)] before:bg-size-[32px_32px] before:[mask-image:linear-gradient(transparent,black_38%,black_80%,transparent)] sm:before:bg-size-[48px_48px]", className)}>
    {children}
  </div>
);
