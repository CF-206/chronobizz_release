import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; aide?: string };

export function Champ({ label, aide, id, className, ...props }: Props) {
  const identifiant = id ?? `champ-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <label htmlFor={identifiant} className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-navy">{label}</span>
      <input id={identifiant} className={cn("champ", className)} {...props} />
      {aide ? <span className="mt-1 block text-xs text-navy-soft">{aide}</span> : null}
    </label>
  );
}

type SelectProps = {
  label: string;
  valeur: string;
  onChange: (valeur: string) => void;
  options: { valeur: string; libelle: string }[];
  className?: string;
};

export function Selecteur({ label, valeur, onChange, options, className }: SelectProps) {
  const identifiant = `champ-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <label htmlFor={identifiant} className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-navy">{label}</span>
      <select
        id={identifiant}
        value={valeur}
        onChange={(evenement) => onChange(evenement.target.value)}
        className={cn("champ", className)}
      >
        {options.map((option) => (
          <option key={option.valeur} value={option.valeur}>
            {option.libelle}
          </option>
        ))}
      </select>
    </label>
  );
}
