import { cn } from "@/lib/utils";

export type Ton = "present" | "retard" | "absent" | "incomplet" | "info";

const TONS: Record<Ton, string> = {
  present: "bg-green/12 text-green",
  retard: "bg-amber/20 text-[#A96A00]",
  absent: "bg-red/12 text-red",
  incomplet: "bg-amber/20 text-[#A96A00]",
  info: "bg-navy/8 text-navy-soft",
};

export function Statut({ ton, children }: { ton: Ton; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        TONS[ton],
      )}
    >
      {children}
    </span>
  );
}

const COULEURS_ETAT: Record<string, string> = {
  pas_pointe: "bg-green",
  en_poste: "bg-navy",
  en_pause: "bg-amber",
  termine: "bg-red",
};

export function PastilleEtat({ etat }: { etat: string }) {
  return <span className={cn("pastille", COULEURS_ETAT[etat] ?? "bg-navy-soft")} />;
}
