import type { ReactNode } from "react";

export function EnTete({
  titre,
  sousTitre,
  action,
}: {
  titre: string;
  sousTitre?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-5 flex items-start justify-between gap-3">
      <div className="relative pl-3">
        <span className="absolute left-0 top-1 h-[calc(100%-4px)] w-1 rounded-full bg-orange" />
        <h1 className="titre leading-tight">{titre}</h1>
        {sousTitre ? <p className="text-sm text-navy-soft">{sousTitre}</p> : null}
      </div>
      {action}
    </header>
  );
}
