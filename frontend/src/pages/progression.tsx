import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, CalendarRange, Flame, Minus } from "lucide-react";

import { EnTete } from "@/components/entete";
import { Card, CardTitre } from "@/components/ui/card";
import { api, messageErreur, type Jour } from "@/lib/api";
import { heures, jourLisible } from "@/lib/format";
import { cn } from "@/lib/utils";

const NB_SEMAINES = 8;

function isoDuJour(date: Date): string {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(date);
}

/** Lundi de la semaine contenant la date (ISO AAAA-MM-JJ). */
function lundiDe(dateIso: string): string {
  const date = new Date(`${dateIso.slice(0, 10)}T12:00:00`);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return isoDuJour(date);
}

function libelleSemaine(dateIso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(
    new Date(`${dateIso}T12:00:00`),
  );
}

export default function Progression() {
  const [jours, setJours] = useState<Jour[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    api
      .historique(70)
      .then(setJours)
      .catch((probleme) => setErreur(messageErreur(probleme)));
  }, []);

  if (erreur) {
    return (
      <>
        <EnTete titre="Ma progression" sousTitre="Mes heures, semaine après semaine" />
        <p className="rounded-lg bg-red/10 p-3 text-sm text-red">{erreur}</p>
      </>
    );
  }

  if (!jours) {
    return (
      <>
        <EnTete titre="Ma progression" sousTitre="Mes heures, semaine après semaine" />
        <p className="text-sm text-navy-soft">Chargement…</p>
      </>
    );
  }

  const minutesParSemaine = new Map<string, number>();
  for (const jour of jours) {
    const cle = lundiDe(jour.date);
    minutesParSemaine.set(cle, (minutesParSemaine.get(cle) ?? 0) + jour.heures_travaillees_minutes);
  }

  const lundiCourant = lundiDe(isoDuJour(new Date()));
  const semaines: { debut: string; minutes: number; courante: boolean }[] = [];
  for (let index = NB_SEMAINES - 1; index >= 0; index -= 1) {
    const debut = new Date(`${lundiCourant}T12:00:00`);
    debut.setDate(debut.getDate() - index * 7);
    const cle = isoDuJour(debut);
    semaines.push({
      debut: cle,
      minutes: minutesParSemaine.get(cle) ?? 0,
      courante: index === 0,
    });
  }

  const courante = semaines[semaines.length - 1];
  const precedentes = semaines.slice(0, -1);
  const precedente = precedentes[precedentes.length - 1];
  const ecart = courante.minutes - precedente.minutes;

  const semainesTravaillees = precedentes.filter((semaine) => semaine.minutes > 0);
  const moyenne = semainesTravaillees.length
    ? Math.round(
        semainesTravaillees.reduce((somme, semaine) => somme + semaine.minutes, 0) /
          semainesTravaillees.length,
      )
    : 0;

  const meilleure = jours.reduce<Jour | null>(
    (record, jour) =>
      !record || jour.heures_travaillees_minutes > record.heures_travaillees_minutes ? jour : record,
    null,
  );

  const moisCourant = lundiCourant.slice(0, 7);
  const totalMois = jours
    .filter((jour) => jour.date.slice(0, 7) === moisCourant)
    .reduce((somme, jour) => somme + jour.heures_travaillees_minutes, 0);

  const graphique = semaines.map((semaine) => ({
    label: libelleSemaine(semaine.debut),
    minutes: semaine.minutes,
    courante: semaine.courante,
  }));

  const maximum = Math.max(1, ...graphique.map((point) => point.minutes));
  const Egal = ecart === 0 ? Minus : ecart > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <>
      <EnTete titre="Ma progression" sousTitre="Vous seul, semaine après semaine" />

      <Card coupee className="mb-4 bg-navy text-white">
        <p className="font-display text-[13px] font-bold uppercase tracking-[0.14em] text-white/70">
          Cette semaine
        </p>
        <div className="mt-1 flex items-end justify-between">
          <p className="font-display text-4xl font-bold leading-none">
            {heures(courante.minutes)}
          </p>
          <p
            className={cn(
              "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold",
              ecart > 0 && "bg-green/20 text-green-100",
              ecart < 0 && "bg-white/10 text-white/80",
              ecart === 0 && "bg-white/10 text-white/70",
            )}
          >
            <Egal className="h-3.5 w-3.5" />
            {ecart === 0 ? "stable" : `${ecart > 0 ? "+" : "−"}${heures(Math.abs(ecart))}`}
          </p>
        </div>
        <p className="mt-2 text-xs text-white/60">
          Comparé à la semaine du {libelleSemaine(precedente.debut)} ({heures(precedente.minutes)}).
          Aucun autre salarié n'apparaît ici : la comparaison est uniquement avec vous-même.
        </p>
      </Card>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <Card coupee className="p-3">
          <Flame className="h-5 w-5 text-orange" aria-hidden="true" />
          <p className="mt-1 text-xs text-navy-soft">Meilleure journée</p>
          <p className="font-display text-2xl font-bold leading-none text-navy">
            {meilleure ? heures(meilleure.heures_travaillees_minutes) : "0 h 00"}
          </p>
          <p className="mt-1 text-[11px] text-navy-soft">
            {meilleure ? jourLisible(meilleure.date) : "aucune journée"}
          </p>
        </Card>
        <Card coupee className="p-3">
          <CalendarRange className="h-5 w-5 text-orange" aria-hidden="true" />
          <p className="mt-1 text-xs text-navy-soft">Total du mois</p>
          <p className="font-display text-2xl font-bold leading-none text-navy">
            {heures(totalMois)}
          </p>
          <p className="mt-1 text-[11px] text-navy-soft">
            moyenne {heures(moyenne)} / semaine
          </p>
        </Card>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <Card className="mb-4">
        <CardTitre>Les {NB_SEMAINES} dernières semaines</CardTitre>
        <div className="mt-2 h-[210px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={graphique} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(28,58,91,0.10)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={11}
                width={36}
                domain={[0, Math.ceil(maximum * 1.15)]}
                tickFormatter={(valeur: number) => `${Math.round(valeur / 60)} h`}
              />
              <Tooltip
                cursor={{ fill: "rgba(247,148,30,0.08)" }}
                formatter={(valeur) => [heures(Number(valeur)), "Semaine"]}
              />
              <Bar dataKey="minutes" radius={[3, 3, 0, 0]}>
                {graphique.map((point) => (
                  <Cell
                    key={point.label}
                    fill={point.courante ? "#F7931E" : "rgba(28,58,91,0.35)"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-[11px] text-navy-soft">
          La barre orange correspond à la semaine en cours.
        </p>
      </Card>

      <div>
      <CardTitre className="mb-2 pl-1">Mes journées récentes</CardTitre>
      <ul className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
        {jours.slice(0, 5).map((jour) => (
          <li key={jour.date}>
            <Card className="flex items-center justify-between p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold capitalize text-navy">
                  {jourLisible(jour.date)}
                </p>
                <p className="text-[11px] text-navy-soft">
                  {jour.pointages.length} pointage{jour.pointages.length > 1 ? "s" : ""}
                  {jour.incomplet ? " · journée incomplète" : ""}
                </p>
              </div>
              <span className="shrink-0 font-display text-base font-bold tabular-nums text-navy">
                {heures(jour.heures_travaillees_minutes)}
              </span>
            </Card>
          </li>
        ))}
      </ul>
      </div>
      </div>

      {jours.length === 0 ? (
        <Card>
          <p className="text-sm text-navy-soft">
            Aucune journée pointée pour l'instant : votre progression apparaîtra après votre premier
            pointage.
          </p>
        </Card>
      ) : null}
    </>
  );
}
