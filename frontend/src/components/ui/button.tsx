import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type Variante = "principal" | "secondaire" | "fantome";

const BASE =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 font-display text-base " +
  "font-bold uppercase tracking-wide transition active:translate-y-px " +
  "disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0";

const VARIANTES: Record<Variante, string> = {
  principal: "bg-orange text-white border-b-2 border-orange-dark hover:brightness-105",
  secondaire: "bg-white text-navy border-[1.5px] border-orange/50 hover:bg-orange/5",
  fantome: "text-navy-soft hover:bg-navy/5 hover:text-navy",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante };

export function Button({ variante = "principal", className, ...props }: Props) {
  return <button className={cn(BASE, VARIANTES[variante], className)} {...props} />;
}
