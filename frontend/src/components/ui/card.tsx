import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type Props = HTMLAttributes<HTMLDivElement> & { coupee?: boolean };

export function Card({ className, coupee = false, ...props }: Props) {
  return <div className={cn("carte p-4", coupee && "carte-coupee", className)} {...props} />;
}

export function CardTitre({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "font-display text-[13px] font-bold uppercase tracking-[0.12em] text-navy",
        className,
      )}
      {...props}
    />
  );
}
