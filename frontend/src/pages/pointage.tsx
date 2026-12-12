import { useCallback, useEffect, useState } from "react";
import { Clock, Coffee, Sun } from "lucide-react";

import { EnTete } from "@/components/entete";
import { Button } from "@/components/ui/button";
import { Card, CardTitre } from "@/components/ui/card";
import { Progression } from "@/components/ui/progression";
import { PastilleEtat, Statut } from "@/components/ui/statut";
import { api, messageErreur, type Resume, type TypePointage } from "@/lib/api";
import { etatLisible, heureCourte, heures } from "@/lib/format";

const LIBELLES: Record<TypePointage, string> = {
  arrivee: "Arrivée",
  sortie_pause: "Départ en pause",
  retour_pause: "Reprise de pause",
  depart: "Départ",
};

const ACTIONS: Record<string, { bouton: string; suite: string }> = {
  pas_pointe: { bouton: "POINTER", suite: "Arrivée" },
  en_poste: { bouton: "POINTER", suite: "Départ en pause" },
  en_pause: { bouton: "REPRENDRE", suite: "Reprise de pause" },
  termine: { bouton: "TERMINÉ", suite: "" },
};

export default function Pointage() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    try {
      setResume(await api.resume());
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    }
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function pointer(type: TypePointage | null) {
    setEnvoi(true);
    setErreur(null);
    try {
      await api.badger(type);
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    } finally {
      setEnvoi(false);
    }
  }

  if (!resume) {
    return (
      <>
        <EnTete titre="Pointage" sousTitre="Chargement de votre journée…" />
        {erreur ? <p className="rounded-lg bg-red/10 p-3 text-sm text-red">{erreur}</p> : null}
      </>
    );
  }

  const { jour, semaine } = resume;
  const dernier = jour.pointages[jour.pointages.length - 1];
  // Une seule pause par jour : après la reprise, il ne reste que le départ.
  const apresPause = dernier?.type === "retour_pause";
  const action = apresPause
    ? { bouton: "DÉPART", suite: "Départ" }
    : (ACTIONS[jour.etat] ?? ACTIONS.pas_pointe);
  const pourcentage = semaine.quota_minutes
    ? (semaine.effectue_minutes / semaine.quota_minutes) * 100
    : 0;
  const peutPartirSansPause = jour.etat === "en_poste" && !apresPause;

  return (
    <>
      <EnTete
        titre="Pointage"
        sousTitre={new Date().toLocaleDateString("fr-FR", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
        action={
          jour.retard ? <Statut ton="retard">Retard</Statut> : undefined
        }
      />

      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div>
      <div className="mb-4 flex items-center justify-center gap-2 text-sm font-medium">
        <PastilleEtat etat={jour.etat} />
        <span>{etatLisible(jour.etat)}</span>
        {dernier && jour.etat !== "pas_pointe" ? (
          <span className="text-navy-soft">depuis {heureCourte(dernier.horodatage)}</span>
        ) : null}
      </div>

      <div className="mb-6 flex flex-col items-center">
        <button
          type="button"
          onClick={() => void pointer(null)}
          disabled={envoi || jour.etat === "termine"}
          aria-label={`Pointer : ${action.suite || "journée terminée"}`}
          className="relative flex h-56 w-56 items-center justify-center rounded-full border-[10px] border-navy
            bg-gradient-to-b from-[#FFB04A] to-orange text-white
            shadow-[0_18px_35px_rgba(28,58,91,0.28)] transition active:translate-y-1
            disabled:cursor-not-allowed disabled:opacity-55 disabled:active:translate-y-0
            motion-safe:animate-pulseur"
        >
          <span className="flex flex-col items-center gap-1">
            <Clock className="h-14 w-14" strokeWidth={2.6} />
            <span className="font-display text-3xl font-bold tracking-[0.08em]">
              {action.bouton}
            </span>
          </span>
        </button>

        {action.suite ? (
          <p className="mt-4 text-sm text-navy-soft">
            Prochain pointage : <span className="font-semibold text-navy">{action.suite}</span>
          </p>
        ) : null}

        {peutPartirSansPause ? (
          <Button
            variante="fantome"
            className="mt-1 h-9 text-sm normal-case"
            onClick={() => void pointer("depart")}
            disabled={envoi}
          >
            <Coffee className="h-4 w-4" />
            Partir sans pause
          </Button>
        ) : null}

        {erreur ? (
          <p role="alert" className="mt-3 rounded-lg bg-red/10 px-3 py-2 text-sm text-red">
            {erreur}
          </p>
        ) : null}
      </div>

      </div>

      <div className="space-y-4">
        <Card coupee>
          <div className="flex items-start justify-between">
            <CardTitre>Aujourd'hui</CardTitre>
            <Sun className="h-5 w-5 text-orange" aria-hidden="true" />
          </div>
          <p className="mt-1 font-display text-5xl font-bold leading-none text-navy">
            {heures(jour.heures_ecoulees_minutes)}
          </p>
          <p className="mt-1 text-xs text-navy-soft">
            {jour.heures_travaillees_minutes === jour.heures_ecoulees_minutes
              ? "Intervalles complets comptabilisés"
              : `${heures(jour.heures_travaillees_minutes)} validés hors intervalle en cours`}
          </p>

          {jour.pointages.length ? (
            <ul className="mt-4 space-y-1.5 border-t border-navy/10 pt-3">
              {jour.pointages.map((pointage) => (
                <li
                  key={pointage.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-navy-soft">{LIBELLES[pointage.type]}</span>
                  <span className="font-semibold tabular-nums text-navy">
                    {heureCourte(pointage.horodatage)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg bg-sky-light px-3 py-2 text-sm text-navy-soft">
              Aucun pointage aujourd'hui. Appuyez sur POINTER pour commencer.
            </p>
          )}
        </Card>

        <Card>
          <div className="flex items-baseline justify-between">
            <CardTitre>Cette semaine</CardTitre>
            <span className="font-display text-sm font-bold text-navy">
              {heures(semaine.effectue_minutes)} / {heures(semaine.quota_minutes)}
            </span>
          </div>
          <Progression valeur={pourcentage} className="mt-3" />
          <div className="mt-2 flex justify-between text-xs text-navy-soft">
            <span>{Math.round(pourcentage)} % du quota</span>
            <span>
              {semaine.restant_minutes > 0
                ? `Reste ${heures(semaine.restant_minutes)}`
                : "Quota atteint"}
            </span>
          </div>
        </Card>
      </div>
      </div>
    </>
  );
}
