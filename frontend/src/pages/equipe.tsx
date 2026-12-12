import { useEffect, useState } from "react";
import {
  AlarmClock,
  CalendarDays,
  CalendarRange,
  Clock3,
  Coffee,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { EnTete } from "@/components/entete";
import { Card, CardTitre } from "@/components/ui/card";
import { PastilleEtat, Statut } from "@/components/ui/statut";
import {
  api,
  messageErreur,
  type LigneTableau,
  type TableauBord as DonneesTableau,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  etatLisible,
  heureCourte,
  heures,
  initiales,
  jourLisible,
  roleLisible,
} from "@/lib/format";

const COULEURS_DONUT = ["#1C3A5B", "#F7931E", "#2FA35B", "#E04F4F"];

function Info({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <div>
      <p className="text-[11px] text-navy-soft">{libelle}</p>
      <p className="text-sm font-semibold tabular-nums text-navy">{valeur}</p>
    </div>
  );
}

function CarteStat({
  icone: Icone,
  libelle,
  valeur,
  sous,
  teinte,
}: {
  icone: typeof Clock3;
  libelle: string;
  valeur: string | number;
  sous?: string;
  teinte: string;
}) {
  return (
    <Card coupee className="p-3">
      <Icone className={`h-5 w-5 ${teinte}`} aria-hidden="true" />
      <p className="mt-1 text-xs text-navy-soft">{libelle}</p>
      <p className={`font-display text-3xl font-bold leading-none ${teinte}`}>{valeur}</p>
      {sous ? <p className="mt-1 text-[11px] text-navy-soft">{sous}</p> : null}
    </Card>
  );
}

function Recapitulatif({ ligne }: { ligne: LigneTableau }) {
  const quota = Math.round((ligne.heures_semaine ?? 35) * 60);
  const pourcent = quota > 0 ? Math.min(100, Math.round((ligne.minutes_semaine / quota) * 100)) : 0;

  return (
    <Card className="mb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
            {initiales(ligne.prenom, ligne.nom)}
          </span>
          <div>
            <p className="text-sm font-semibold text-navy">
              {ligne.prenom} {ligne.nom}
            </p>
            <p className="text-xs text-navy-soft">
              {ligne.role ? roleLisible(ligne.role) : "Salarié"} · contrat{" "}
              {ligne.heures_semaine !== null ? `${ligne.heures_semaine} h` : "non défini"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-navy-soft">
            <PastilleEtat etat={ligne.etat} />
            {etatLisible(ligne.etat)}
          </span>
          {ligne.retard ? <Statut ton="retard">Retard</Statut> : null}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-navy/10 pt-3 sm:grid-cols-4">
        <Info
          libelle="Arrivée"
          valeur={ligne.arrivee ? heureCourte(ligne.arrivee) : "—"}
        />
        <Info libelle="Pause" valeur={ligne.pause ? heureCourte(ligne.pause) : "—"} />
        <Info libelle="Départ" valeur={ligne.depart ? heureCourte(ligne.depart) : "—"} />
        <Info libelle="Aujourd'hui" valeur={heures(ligne.minutes_jour)} />
        <Info libelle="Cette semaine" valeur={heures(ligne.minutes_semaine)} />
        <Info libelle="Ce mois" valeur={heures(ligne.minutes_mois)} />
        <Info libelle="Jours pointés" valeur={`${ligne.jours_pointes}`} />
        <Info libelle="Retards (mois)" valeur={`${ligne.retards}`} />
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-navy-soft">Semaine en cours</span>
          <span className="font-semibold tabular-nums text-navy">
            {heures(ligne.minutes_semaine)} / {heures(quota)}
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy/10">
          <div
            className="h-full rounded-full bg-orange transition-[width]"
            style={{ width: `${pourcent}%` }}
          />
        </div>
      </div>
    </Card>
  );
}

function TableauEquipe({ lignes, admin }: { lignes: LigneTableau[]; admin: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-navy/15 text-left text-[10px] uppercase tracking-[0.08em] text-navy-soft">
            <th className="py-2 pr-3 font-semibold">Salarié</th>
            <th className="py-2 pr-3 font-semibold">État</th>
            <th className="py-2 pr-3 font-semibold">Arrivée</th>
            <th className="py-2 pr-3 font-semibold">Pause</th>
            <th className="py-2 pr-3 font-semibold">Départ</th>
            <th className="py-2 pr-3 text-right font-semibold">Jour</th>
            <th className="py-2 pr-3 text-right font-semibold">Semaine</th>
            <th className="py-2 pr-3 text-right font-semibold">Mois</th>
            <th className="py-2 pr-3 text-right font-semibold">Contrat</th>
            <th className="py-2 pr-3 text-right font-semibold">Jours</th>
            <th className="py-2 text-right font-semibold">Retards</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((ligne) => (
            <tr
              key={String(ligne.utilisateur_id)}
              className="border-b border-navy/5 align-middle last:border-0"
            >
              <td className="py-2.5 pr-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                    {initiales(ligne.prenom, ligne.nom)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy">
                      {ligne.prenom} {ligne.nom}
                    </p>
                    {admin ? (
                      <p className="truncate text-[11px] text-navy-soft">
                        {ligne.email ?? "sans email"}
                        {ligne.role ? ` · ${roleLisible(ligne.role)}` : ""}
                      </p>
                    ) : null}
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3">
                <span className="flex items-center gap-1.5 text-xs text-navy-soft">
                  <PastilleEtat etat={ligne.etat} />
                  {etatLisible(ligne.etat)}
                </span>
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 tabular-nums text-navy-soft">
                {ligne.arrivee ? heureCourte(ligne.arrivee) : "—"}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 tabular-nums text-navy-soft">
                {ligne.pause ? heureCourte(ligne.pause) : "—"}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 tabular-nums text-navy-soft">
                {ligne.depart ? heureCourte(ligne.depart) : "—"}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 text-right font-display font-bold tabular-nums text-navy">
                {heures(ligne.minutes_jour)}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-navy">
                {heures(ligne.minutes_semaine)}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-navy-soft">
                {heures(ligne.minutes_mois)}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-navy-soft">
                {ligne.heures_semaine !== null ? `${ligne.heures_semaine} h` : "—"}
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-navy-soft">
                {ligne.jours_pointes}
              </td>
              <td className="whitespace-nowrap py-2.5 text-right">
                {ligne.retards > 0 ? (
                  <Statut ton="retard">{ligne.retards}</Statut>
                ) : (
                  <span className="text-navy-soft">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function TableauDeBord() {
  const { utilisateur } = useAuth();
  const role = utilisateur?.role ?? "employe";
  const estAdmin = role === "admin";
  const estEmploye = role === "employe";

  const [donnees, setDonnees] = useState<DonneesTableau | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    api
      .tableauBord()
      .then(setDonnees)
      .catch((probleme) => setErreur(messageErreur(probleme)));
  }, []);

  if (erreur) {
    return (
      <>
        <EnTete titre="Tableau de bord" sousTitre="Récapitulatif" />
        <p className="rounded-lg bg-red/10 p-3 text-sm text-red">{erreur}</p>
      </>
    );
  }

  if (!donnees) {
    return (
      <>
        <EnTete titre="Tableau de bord" sousTitre="Récapitulatif" />
        <p className="text-sm text-navy-soft">Chargement…</p>
      </>
    );
  }

  const sousTitre = estAdmin
    ? `Vue globale de l'entreprise · ${jourLisible(donnees.date)}`
    : estEmploye
      ? `Mon activité · ${jourLisible(donnees.date)}`
      : `Mon activité et mon équipe · ${jourLisible(donnees.date)}`;

  const barres = donnees.graphique.labels.map((label, index) => ({
    jour: label,
    Équipe: donnees.graphique.equipe[index] ?? 0,
    Moi: donnees.graphique.moi[index] ?? 0,
  }));

  const donut = [
    { name: "En poste", value: donnees.stats.en_poste },
    { name: "En pause", value: donnees.stats.en_pause },
    { name: "Terminés", value: donnees.stats.termines },
    { name: "Absents", value: donnees.stats.absents },
  ];
  const totalDonut = donut.reduce((somme, part) => somme + part.value, 0);

  return (
    <>
      <EnTete titre="Tableau de bord" sousTitre={sousTitre} />

      {estEmploye && donnees.moi ? (
        <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
          <CarteStat
            icone={Clock3}
            libelle="Aujourd'hui"
            valeur={heures(donnees.moi.minutes_jour)}
            sous={etatLisible(donnees.moi.etat)}
            teinte="text-navy"
          />
          <CarteStat
            icone={CalendarRange}
            libelle="Cette semaine"
            valeur={heures(donnees.moi.minutes_semaine)}
            sous={`sur ${heures(Math.round((donnees.moi.heures_semaine ?? 35) * 60))}`}
            teinte="text-green"
          />
          <CarteStat
            icone={CalendarDays}
            libelle="Ce mois"
            valeur={heures(donnees.moi.minutes_mois)}
            sous={`${donnees.moi.jours_pointes} jour(s) pointé(s)`}
            teinte="text-navy"
          />
          <CarteStat
            icone={AlarmClock}
            libelle="Retards"
            valeur={donnees.moi.retards}
            sous="ce mois"
            teinte="text-amber"
          />
        </div>
      ) : (
        <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
          <CarteStat
            icone={UserCheck}
            libelle="Présents"
            valeur={donnees.stats.presents}
            sous={`${heures(donnees.stats.minutes_jour)} pointées`}
            teinte="text-green"
          />
          <CarteStat
            icone={Coffee}
            libelle="En pause"
            valeur={donnees.stats.en_pause}
            sous={`${donnees.stats.en_poste} en poste`}
            teinte="text-amber"
          />
          <CarteStat
            icone={Clock3}
            libelle="Retards"
            valeur={donnees.stats.retards}
            sous="aujourd'hui"
            teinte="text-amber"
          />
          <CarteStat
            icone={UserX}
            libelle="Absents"
            valeur={donnees.stats.absents}
            sous={`${donnees.stats.termines} journée(s) terminée(s)`}
            teinte="text-red"
          />
        </div>
      )}

      {donnees.moi ? <Recapitulatif ligne={donnees.moi} /> : null}

      <div className={estEmploye ? "mb-4" : "mb-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4"}>
        <Card className="mb-4 lg:mb-0">
          <CardTitre>Heures par jour, cette semaine</CardTitre>
          <div className="mt-2 h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barres} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(28,58,91,0.10)" />
                <XAxis dataKey="jour" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  width={36}
                  tickFormatter={(valeur: number) => `${Math.round(valeur / 60)} h`}
                />
                <Tooltip
                  cursor={{ fill: "rgba(247,148,30,0.08)" }}
                  formatter={(valeur) => [heures(Number(valeur)), ""]}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                {estEmploye ? (
                  <Bar dataKey="Moi" fill="#F7931E" radius={[3, 3, 0, 0]} />
                ) : (
                  <Bar dataKey="Équipe" fill="#F7931E" radius={[3, 3, 0, 0]} />
                )}
                {estAdmin || estEmploye ? null : (
                  <Bar dataKey="Moi" fill="#1C3A5B" radius={[3, 3, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {estEmploye ? null : (
          <Card className="mb-4">
            <CardTitre>Répartition du jour</CardTitre>
            {totalDonut > 0 ? (
              <div className="mt-1 h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donut}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {donut.map((part, index) => (
                        <Cell key={part.name} fill={COULEURS_DONUT[index]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(valeur) => [`${String(valeur)} personne(s)`, ""]} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-2 text-sm text-navy-soft">
                Aucun pointage enregistré aujourd'hui.
              </p>
            )}
          </Card>
        )}
      </div>

      {estEmploye ? null : (
        <Card>
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <CardTitre>{estAdmin ? "Toute l'équipe" : "Mon équipe"}</CardTitre>
            <p className="text-[11px] text-navy-soft">
              {donnees.equipe.length} salarié{donnees.equipe.length > 1 ? "s" : ""} · cumul du mois
              en cours
            </p>
          </div>
          <TableauEquipe lignes={donnees.equipe} admin={estAdmin} />
        </Card>
      )}
    </>
  );
}
