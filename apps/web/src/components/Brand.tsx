import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export const Brand = ({ href = "/" }: { href?: string }) => (
  <Link href={href} className="inline-flex w-fit items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight">
    <span className="grid size-9 place-items-center rounded-[10px] bg-primary text-primary-foreground">
      <LockKeyhole aria-hidden="true" className="size-[18px]" />
    </span>
    EnvCove
  </Link>
);
