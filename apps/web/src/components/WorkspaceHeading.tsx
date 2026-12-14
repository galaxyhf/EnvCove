import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type WorkspaceHeadingProps = {
  title: string;
  description?: string;
  context?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export const WorkspaceHeading = ({ title, description, context, children, className }: WorkspaceHeadingProps) => (
  <header className={cn("mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b pb-5 sm:mb-8 sm:pb-6", className)}>
    <div className="min-w-0">
      {context && <div className="mb-2 text-sm text-muted-foreground">{context}</div>}
      <h1 className="text-[clamp(1.85rem,3.8vw,3rem)] leading-[1.12] font-semibold tracking-[-0.065em] wrap-anywhere">{title}</h1>
      {description && <p className="mt-2 max-w-[62ch] text-sm leading-6 text-muted-foreground">{description}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </header>
);
