import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

import { EnTete } from "@/components/entete";
import { Card } from "@/components/ui/card";
import { Statut, type Ton } from "@/components/ui/statut";
import { api, messageErreur, type Jour } from "@/lib/api";
import { heureCourte, heures, jourLisible } from "@/lib/format";

const LIBELLES: Record<string, string> = {
  arrivee: "Arrivée",
  sortie_pause: "Pause",
  retour_pause: "Reprise",
  depart: "Départ",
};

function tonDeLaJournee(jour: Jour): { ton: Ton; texte: string } {
  if (jour.incomplet) return { ton: "incomplet", texte: "Incomplet" };
  if (jour.retard) return { ton: "retard", texte: "Retard" };
  return { ton: "present", texte: "Complet" };
}

export default function Historique() {
  const [jours, setJours] = useState<Jour[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    api
      .historique(21)
      .then(setJours)
      .catch((probleme) => setErreur(messageErreur(probleme)));
  }, []);

  const total = jours?.reduce((somme, jour) => somme + jour.heures_travaillees_minutes, 0) ?? 0;

  return (
    <>
      <EnTete titre="Mon historique" sousTitre="Les trois dernières semaines" />

      {erreur ? <p className="rounded-lg bg-red/10 p-3 text-sm text-red">{erreur}</p> : null}

      {jours === null && !erreur ? (
        <p className="text-sm text-navy-soft">Chargement…</p>
      ) : null}

      {jours && jours.length > 0 ? (
        <>
          <Card coupee className="mb-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-navy-soft">Total des journées pointées</p>
              <CalendarDays className="h-5 w-5 text-orange" aria-hidden="true" />
            </div>
            <p className="font-display text-4xl font-bold leading-tight text-navy">
              {heures(total)}
            </p>
            <p className="text-xs text-navy-soft">
              sur {jours.length} journée{jours.length > 1 ? "s" : ""} enregistrée
              {jours.length > 1 ? "s" : ""}
            </p>
          </Card>

          <ul className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            {jours.map((jour) => {
              const statut = tonDeLaJournee(jour);
              return (
                <li key={jour.date}>
                  <Card className="p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[15px] font-semibold capitalize text-navy">
                          {jourLisible(jour.date)}
                        </p>
                        <p className="text-xs text-navy-soft">
                          {jour.pointages
                            .map((pointage) => heureCourte(pointage.horodatage))
                            .join(" · ")}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-display text-lg font-bold tabular-nums text-navy">
                          {heures(jour.heures_travaillees_minutes)}
                        </span>
                        <Statut ton={statut.ton}>{statut.texte}</Statut>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-navy/10 pt-2 text-[11px] text-navy-soft">
                      {jour.pointages.map((pointage) => (
                        <span key={pointage.id}>
                          {LIBELLES[pointage.type] ?? pointage.type}{" "}
                          <span className="font-semibold text-navy">
                            {heureCourte(pointage.horodatage)}
                          </span>
                        </span>
                      ))}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      {jours && jours.length === 0 ? (
        <Card>
          <p className="text-sm text-navy-soft">
            Aucun pointage sur les trois dernières semaines. Rendez-vous sur l'écran Pointage pour
            badger votre arrivée.
          </p>
        </Card>
      ) : null}
    </>
  );
}
