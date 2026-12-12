import { cn } from "@/lib/utils";

type Props = { valeur: number; className?: string; ton?: "orange" | "vert" };

export function Progression({ valeur, className, ton = "orange" }: Props) {
  const borne = Math.min(100, Math.max(0, Math.round(valeur)));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-navy/10", className)}>
      <div
        className={cn("h-full rounded-full transition-all", ton === "vert" ? "bg-green" : "bg-orange")}
        style={{ width: `${borne}%` }}
      />
    </div>
  );
}
