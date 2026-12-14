import { NavigationLink } from "@/components/NavigationLink";
import { Braces } from "lucide-react";

export const Brand = ({ href = "/" }: { href?: string }) => (
  <NavigationLink href={href} prefetch={href === "/" ? true : undefined} className="inline-flex w-fit items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight">
    <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
      <Braces aria-hidden="true" className="size-[18px]" />
    </span>
    EnvCove
  </NavigationLink>
);
