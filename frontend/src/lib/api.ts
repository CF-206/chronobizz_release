/**
 * Client de données de ChronoBizz + types partagés avec les écrans.
 *
 * Deux modes, choisis à la compilation :
 * - Supabase (clés présentes dans `.env.local`) ;
 * - démo (aucune clé) : données fictives en mémoire, aucun serveur.
 */

import { demo, MODE_DEMO } from "@/lib/demo";
import { MODE_SUPABASE, supabase } from "@/lib/supabase";

export const EVENEMENT_DECONNEXION = "chronobizz:deconnexion";
const CLE_JETON = "chronobizz.jeton";

export type Role = "employe" | "responsable" | "admin";
export type Etat = "pas_pointe" | "en_poste" | "en_pause" | "termine";
export type TypePointage = "arrivee" | "sortie_pause" | "retour_pause" | "depart";
export type Id = string | number;

export type Moi = {
  id: Id;
  email: string;
  nom: string;
  prenom: string;
  role: Role;
  entreprise: string;
  equipe_id: Id | null;
  heures_semaine: number | null;
};

export type Pointage = {
  id: Id;
  jour: string;
  type: TypePointage;
  horodatage: string;
  statut: "present" | "retard";
};

export type Jour = {
  date: string;
  etat: Etat;
  retard: boolean;
  incomplet: boolean;
  heures_travaillees_minutes: number;
  heures_ecoulees_minutes: number;
  pointages: Pointage[];
};

export type JourSemaine = {
  jour: string;
  minutes: number;
  retard: boolean;
  incomplet: boolean;
  absent: boolean;
};

export type Semaine = {
  debut: string;
  fin: string;
  quota_minutes: number;
  effectue_minutes: number;
  restant_minutes: number;
  jours: JourSemaine[];
};

export type Resume = { jour: Jour; semaine: Semaine };

export type MembreEquipe = {
  utilisateur_id: Id;
  nom: string;
  prenom: string;
  etat: Etat;
  minutes: number;
  retard: boolean;
  heures_semaine: number | null;
};

export type Equipe = {
  date: string;
  presents: number;
  retards: number;
  absents: number;
  membres: MembreEquipe[];
  graphique: { labels: string[]; equipe: number[]; moi: number[] };
};

export type LigneTableau = {
  utilisateur_id: Id;
  nom: string;
  prenom: string;
  email: string | null;
  role: Role | null;
  actif: boolean;
  heures_semaine: number | null;
  etat: Etat;
  retard: boolean;
  arrivee: string | null;
  pause: string | null;
  depart: string | null;
  minutes_jour: number;
  minutes_semaine: number;
  minutes_mois: number;
  jours_pointes: number;
  retards: number;
};

export type StatsTableau = {
  presents: number;
  en_poste: number;
  en_pause: number;
  termines: number;
  absents: number;
  retards: number;
  minutes_jour: number;
  minutes_semaine: number;
};

export type TableauBord = {
  date: string;
  moi: LigneTableau | null;
  equipe: LigneTableau[];
  stats: StatsTableau;
  graphique: { labels: string[]; equipe: number[]; moi: number[] };
};

export type UtilisateurAdmin = {
  id: Id;
  email: string;
  nom: string;
  prenom: string;
  role: Role;
  actif: boolean;
  equipe_id: Id | null;
  heures_semaine: number | null;
};

export type EquipeAdmin = {
  id: Id;
  nom: string;
  responsable_id: Id | null;
  nb_membres: number;
};

export type Parametres = {
  heure_arrivee: string;
  seuil_retard_minutes: number;
  quota_heures_defaut: number;
};

export type NouveauCompte = {
  email: string;
  nom: string;
  prenom: string;
  role: Role;
  mot_de_passe: string;
  heures_semaine: number;
  equipe_id: Id | null;
};

export class ErreurApi extends Error {
  constructor(
    public code: number,
    message: string,
  ) {
    super(message);
    this.name = "ErreurApi";
  }
}

/** Message affichable pour n'importe quelle erreur remontée par un écran. */
export function messageErreur(erreur: unknown): string {
  if (erreur instanceof ErreurApi) return erreur.message;
  if (erreur instanceof Error && erreur.message) return erreur.message;
  return "Le serveur ne répond pas. Vérifiez votre connexion puis réessayez.";
}

export function jeton(): string | null {
  return localStorage.getItem(CLE_JETON);
}

export function memoriserJeton(valeur: string | null): void {
  if (valeur) localStorage.setItem(CLE_JETON, valeur);
  else localStorage.removeItem(CLE_JETON);
}

function jetonRequis(): string {
  const valeur = jeton();
  if (!valeur) throw new ErreurApi(401, "Session expirée, reconnectez-vous.");
  return valeur;
}

/**
 * Appel d'une fonction Postgres du schéma public.
 *
 * Le jeton de session est ajouté systématiquement : c'est lui, et non un
 * utilisateur Supabase Auth, qui identifie l'appelant côté serveur.
 */
async function appel<T>(
  fonction: string,
  parametres: Record<string, unknown>,
  defaut: string,
): Promise<T> {
  const { data, error } = await supabase().rpc(fonction, {
    p_jeton: jetonRequis(),
    ...parametres,
  });
  if (error) throw erreurDe(error, defaut);
  return data as T;
}

/** Garde les mêmes promesses et les mêmes rejets d'erreur qu'un appel réseau. */
function local<T>(calcul: () => T): Promise<T> {
  try {
    return Promise.resolve(calcul());
  } catch (probleme) {
    return Promise.reject(probleme instanceof Error ? probleme : new Error(String(probleme)));
  }
}

/* ------------------------------------------------------------------------- */
/* Helpers Supabase                                                          */
/* ------------------------------------------------------------------------- */

type ErreurSupabase = { message?: string; code?: string } | null;

/** Les fonctions Postgres signalent le motif par un préfixe « CODE: texte ». */
function erreurDe(probleme: ErreurSupabase, defaut: string): ErreurApi {
  const brut = probleme?.message ?? defaut;
  const motif = /^([A-Z_]+):\s*/.exec(brut)?.[1];
  const message = brut.replace(/^[A-Z_]+:\s*/, "");

  if (motif === "SESSION_INVALIDE") {
    return new ErreurApi(401, "Session expirée, reconnectez-vous.");
  }
  if (motif === "COMPTE_DESACTIVE") {
    return new ErreurApi(401, "Ce compte est désactivé par l'administrateur.");
  }
  if (motif === "EMAIL_MDP_INCORRECT" || probleme?.code === "28P01") {
    return new ErreurApi(401, "Email ou mot de passe incorrect.");
  }
  if (motif === "ACCES_REFUSE") {
    return new ErreurApi(403, message);
  }
  if (probleme?.code === "23505" || brut.toLowerCase().includes("duplicate key")) {
    return new ErreurApi(409, "Cette valeur existe déjà.");
  }
  return new ErreurApi(400, message);
}

const FUSEAU = "Europe/Paris";
const jourIso = new Intl.DateTimeFormat("fr-CA", { timeZone: FUSEAU });

function aujourdHui(): string {
  return jourIso.format(new Date());
}

function decaler(date: string, jours: number): string {
  const valeur = new Date(`${date}T12:00:00`);
  valeur.setDate(valeur.getDate() + jours);
  return jourIso.format(valeur);
}

function lundiDeLaSemaine(date: string): string {
  return decaler(date, -((new Date(`${date}T12:00:00`).getDay() + 6) % 7));
}

function libelleCourt(date: string): string {
  const texte = new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(
    new Date(`${date}T12:00:00`),
  );
  return `${texte.charAt(0).toUpperCase()}${texte.slice(1).replace(".", "")}`;
}

function etatDe(pointages: Pointage[]): Etat {
  if (!pointages.length) return "pas_pointe";
  const dernier = pointages[pointages.length - 1];
  if (dernier.type === "depart") return "termine";
  if (dernier.type === "sortie_pause") return "en_pause";
  return "en_poste";
}

function minutesEntre(debut: Pointage, fin: Pointage): number {
  return (new Date(fin.horodatage).getTime() - new Date(debut.horodatage).getTime()) / 60000;
}

/** RM-02 : seuls les intervalles complets comptent. */
function minutesTravaillees(pointages: Pointage[]): number {
  let total = 0;
  for (let index = 0; index + 1 < pointages.length; index += 2) {
    total += minutesEntre(pointages[index], pointages[index + 1]);
  }
  return Math.round(total);
}

function minutesEcoulees(pointages: Pointage[]): number {
  const base = minutesTravaillees(pointages);
  const dernier = pointages[pointages.length - 1];
  if (dernier && (dernier.type === "arrivee" || dernier.type === "retour_pause")) {
    const depuis = (Date.now() - new Date(dernier.horodatage).getTime()) / 60000;
    return Math.round(base + Math.max(0, Math.min(depuis, 600)));
  }
  return base;
}

type LigneJournee = {
  utilisateur_id: string;
  jour: string;
  statut: "present" | "retard";
  minutes_travaillees: number | string;
};

type LignePointage = {
  id: number | string;
  utilisateur_id: string;
  jour: string;
  type: TypePointage;
  horodatage: string;
  statut: "present" | "retard";
};

type MembreSource = {
  utilisateur_id: string;
  nom: string;
  prenom: string;
  heures_semaine: number | null;
};

function versPointage(ligne: LignePointage): Pointage {
  return {
    id: ligne.id,
    jour: ligne.jour,
    type: ligne.type,
    horodatage: ligne.horodatage,
    statut: ligne.statut,
  };
}

function construireJour(
  date: string,
  ligne: LigneJournee | undefined,
  pointages: Pointage[],
  aujourd: string,
): Jour {
  const travaillees = Math.max(0, Math.round(Number(ligne?.minutes_travaillees ?? 0)));
  const termine = pointages.some((pointage) => pointage.type === "depart");
  const ecoulees =
    date === aujourd && !termine ? Math.max(travaillees, minutesEcoulees(pointages)) : travaillees;

  return {
    date,
    etat: etatDe(pointages),
    retard: ligne?.statut === "retard",
    incomplet: pointages.length > 0 && !termine,
    heures_travaillees_minutes: travaillees,
    heures_ecoulees_minutes: ecoulees,
    pointages,
  };
}

async function chargerMoi(): Promise<Moi> {
  return appel<Moi>("moi", {}, "Impossible de lire votre profil.");
}

async function chargerJournees(debut: string, fin: string): Promise<LigneJournee[]> {
  return appel<LigneJournee[]>(
    "mes_journees",
    { p_debut: debut, p_fin: fin },
    "Impossible de lire l'historique.",
  );
}

async function chargerPointages(debut: string, fin: string): Promise<Pointage[]> {
  const lignes = await appel<LignePointage[]>(
    "mes_pointages",
    { p_debut: debut, p_fin: fin },
    "Impossible de lire les pointages.",
  );
  return lignes.map(versPointage);
}

type PersonneTableau = {
  utilisateur_id: Id;
  nom: string;
  prenom: string;
  heures_semaine: number | null;
  email?: string | null;
  role?: Role | null;
  actif?: boolean;
};

/** Une ligne de récapitulatif : état du jour + cumuls semaine et mois. */
function ligneTableau(
  personne: PersonneTableau,
  jour: string,
  debutSemaine: string,
  journees: LigneJournee[],
  pointages: Pointage[],
): LigneTableau {
  const siennes = journees.filter(
    (ligne) => String(ligne.utilisateur_id) === String(personne.utilisateur_id),
  );
  const duJour = siennes.find((ligne) => ligne.jour === jour);
  const heuresDe = (type: TypePointage) =>
    pointages.find((pointage) => pointage.type === type)?.horodatage ?? null;

  return {
    utilisateur_id: personne.utilisateur_id,
    nom: personne.nom,
    prenom: personne.prenom,
    email: personne.email ?? null,
    role: personne.role ?? null,
    actif: personne.actif ?? true,
    heures_semaine: personne.heures_semaine,
    etat: etatDe(pointages),
    retard: duJour?.statut === "retard",
    arrivee: heuresDe("arrivee"),
    pause: heuresDe("sortie_pause"),
    depart: heuresDe("depart"),
    minutes_jour: Math.max(0, Math.round(Number(duJour?.minutes_travaillees ?? 0))),
    minutes_semaine: siennes
      .filter((ligne) => ligne.jour >= debutSemaine)
      .reduce((somme, ligne) => somme + Number(ligne.minutes_travaillees), 0),
    minutes_mois: siennes.reduce(
      (somme, ligne) => somme + Number(ligne.minutes_travaillees),
      0,
    ),
    jours_pointes: siennes.length,
    retards: siennes.filter((ligne) => ligne.statut === "retard").length,
  };
}

function statsDe(lignes: LigneTableau[]): StatsTableau {
  return {
    presents: lignes.filter((ligne) => ligne.etat !== "pas_pointe").length,
    en_poste: lignes.filter((ligne) => ligne.etat === "en_poste").length,
    en_pause: lignes.filter((ligne) => ligne.etat === "en_pause").length,
    termines: lignes.filter((ligne) => ligne.etat === "termine").length,
    absents: lignes.filter((ligne) => ligne.etat === "pas_pointe").length,
    retards: lignes.filter((ligne) => ligne.retard).length,
    minutes_jour: lignes.reduce((somme, ligne) => somme + ligne.minutes_jour, 0),
    minutes_semaine: lignes.reduce((somme, ligne) => somme + ligne.minutes_semaine, 0),
  };
}

async function deconnexion(): Promise<void> {
  const valeur = jeton();
  memoriserJeton(null);
  if (MODE_SUPABASE && valeur) {
    await supabase().rpc("deconnexion", { p_jeton: valeur });
  }
}

export const api = {
  async connexion(email: string, motDePasse: string) {
    if (MODE_DEMO) return local(() => demo.connexion(email, motDePasse));

    const { data, error } = await supabase().rpc("connexion", {
      p_email: email.trim(),
      p_mot_de_passe: motDePasse,
    });
    if (error) throw erreurDe(error, "Connexion impossible.");

    const reponse = data as { jeton: string; utilisateur: Moi };
    memoriserJeton(reponse.jeton);
    return { access_token: reponse.jeton, utilisateur: reponse.utilisateur };
  },

  /** Vrai si un jeton de session est déjà stocké. */
  async sessionActive(): Promise<boolean> {
    return Boolean(jeton());
  },

  async deconnexion() {
    await deconnexion();
  },

  async moi() {
    if (MODE_DEMO) return local(() => demo.moi(compteDemo()));
    return chargerMoi();
  },

  async resume() {
    if (MODE_DEMO) return local(() => demo.resume(compteDemo()));

    const jour = aujourdHui();
    const debut = lundiDeLaSemaine(jour);
    const fin = decaler(debut, 6);

    const [lignes, pointages, parametres, moi] = await Promise.all([
      chargerJournees(debut, fin),
      chargerPointages(jour, jour),
      appel<Parametres>("lire_parametres", {}, "Impossible de lire les paramètres."),
      chargerMoi(),
    ]);

    const parJour = new Map(lignes.map((ligne) => [ligne.jour, ligne]));
    const jours: JourSemaine[] = [];
    let effectue = 0;

    for (let index = 0; index < 7; index += 1) {
      const date = decaler(debut, index);
      const futur = date > jour;
      const ligne = parJour.get(date);
      const minutes = futur ? 0 : Math.max(0, Math.round(Number(ligne?.minutes_travaillees ?? 0)));
      if (!futur) effectue += minutes;
      jours.push({
        jour: date,
        minutes,
        retard: ligne?.statut === "retard",
        incomplet: Boolean(ligne) && date !== jour,
        absent: futur || !ligne,
      });
    }

    const heuresSemaine = moi.heures_semaine;
    const quotaMinutes = Math.round(
      (heuresSemaine ?? parametres.quota_heures_defaut ?? 35) * 60,
    );

    return {
      jour: construireJour(jour, parJour.get(jour), pointages, jour),
      semaine: {
        debut,
        fin,
        quota_minutes: quotaMinutes,
        effectue_minutes: effectue,
        restant_minutes: quotaMinutes - effectue,
        jours,
      },
    } satisfies Resume;
  },

  async badger(type: TypePointage | null = null) {
    if (MODE_DEMO) return local(() => demo.badger(compteDemo(), type));

    const date = aujourdHui();
    const pointages = await chargerPointages(date, date);
    const dernier = pointages[pointages.length - 1]?.type;

    // Une seule pause par jour : après la reprise, la seule suite est le départ.
    let choisi = type;
    if (!choisi) {
      if (!dernier) choisi = "arrivee";
      else if (dernier === "arrivee") choisi = "sortie_pause";
      else if (dernier === "sortie_pause") choisi = "retour_pause";
      else if (dernier === "retour_pause") choisi = "depart";
    }
    if (!choisi) throw new ErreurApi(409, "La journée est déjà terminée pour ce compte.");

    const ligne = await appel<LignePointage>(
      "badger",
      { p_type: choisi },
      "Pointage refusé.",
    );
    return versPointage(ligne);
  },

  async historique(jours = 14) {
    if (MODE_DEMO) return local(() => demo.historique(compteDemo(), jours));

    const jour = aujourdHui();
    const debut = decaler(jour, -(jours - 1));
    const [lignes, pointages] = await Promise.all([
      chargerJournees(debut, jour),
      chargerPointages(debut, jour),
    ]);

    const parJour = new Map<string, Pointage[]>();
    for (const pointage of pointages) {
      const liste = parJour.get(pointage.jour) ?? [];
      liste.push(pointage);
      parJour.set(pointage.jour, liste);
    }

    return lignes
      .filter((ligne) => ligne.jour <= jour)
      .sort((a, b) => (a.jour < b.jour ? 1 : -1))
      .map((ligne) => construireJour(ligne.jour, ligne, parJour.get(ligne.jour) ?? [], jour));
  },

  async pointages(debut: string, fin: string) {
    if (MODE_DEMO) return local(() => demo.pointages(compteDemo(), debut, fin));
    return chargerPointages(debut, fin);
  },

  /**
   * Récapitulatif par rôle : l'employé ne voit que lui, le responsable voit
   * son activité et celle de l'équipe, l'admin voit toute l'entreprise.
   */
  async tableauBord() {
    if (MODE_DEMO) return local(() => demo.tableauBord(compteDemo()));

    const jour = aujourdHui();
    const debutSemaine = lundiDeLaSemaine(jour);
    const debutMois = `${jour.slice(0, 7)}-01`;
    const moi = await chargerMoi();

    if (moi.role === "employe") {
      const [lignes, pointages] = await Promise.all([
        chargerJournees(debutMois, jour),
        chargerPointages(jour, jour),
      ]);
      const ligne = ligneTableau(
        {
          utilisateur_id: moi.id,
          nom: moi.nom,
          prenom: moi.prenom,
          heures_semaine: moi.heures_semaine,
          email: moi.email,
          role: moi.role,
        },
        jour,
        debutSemaine,
        lignes,
        pointages,
      );

      const labels: string[] = [];
      const serie: number[] = [];
      for (let index = 0; index < 7; index += 1) {
        const date = decaler(debutSemaine, index);
        if (date > jour) break;
        labels.push(libelleCourt(date));
        serie.push(
          lignes
            .filter((element) => element.jour === date)
            .reduce((somme, element) => somme + Number(element.minutes_travaillees), 0),
        );
      }

      return {
        date: jour,
        moi: ligne,
        equipe: [],
        stats: statsDe([ligne]),
        graphique: { labels, equipe: [], moi: serie },
      } satisfies TableauBord;
    }

    const [membres, lignes, lignesPointages, infos] = await Promise.all([
      appel<MembreSource[]>("equipe_membres", {}, "Impossible de lire l'équipe."),
      appel<LigneJournee[]>(
        "equipe_journees",
        { p_debut: debutMois, p_fin: jour },
        "Impossible de lire l'équipe.",
      ),
      appel<LignePointage[]>(
        "equipe_pointages",
        { p_debut: jour, p_fin: jour },
        "Impossible de lire l'équipe.",
      ),
      moi.role === "admin"
        ? appel<UtilisateurAdmin[]>(
            "admin_utilisateurs",
            {},
            "Impossible de lire les comptes.",
          )
        : Promise.resolve([] as UtilisateurAdmin[]),
    ]);

    const pointagesParPersonne = new Map<string, Pointage[]>();
    for (const ligne of lignesPointages) {
      const cle = String(ligne.utilisateur_id);
      const liste = pointagesParPersonne.get(cle) ?? [];
      liste.push(versPointage(ligne));
      pointagesParPersonne.set(cle, liste);
    }

    const infosParId = new Map(infos.map((compte) => [String(compte.id), compte]));
    const personnes = membres.map((membre) => {
      const info = infosParId.get(String(membre.utilisateur_id));
      return ligneTableau(
        {
          ...membre,
          email: info?.email ?? null,
          role: info?.role ?? null,
          actif: info?.actif ?? true,
        },
        jour,
        debutSemaine,
        lignes,
        pointagesParPersonne.get(String(membre.utilisateur_id)) ?? [],
      );
    });

    const moiLigne =
      personnes.find((personne) => String(personne.utilisateur_id) === String(moi.id)) ?? null;
    const equipe =
      moi.role === "admin"
        ? personnes
        : personnes.filter((personne) => String(personne.utilisateur_id) !== String(moi.id));

    const labels: string[] = [];
    const totalEquipe: number[] = [];
    const serieMoi: number[] = [];
    for (let index = 0; index < 7; index += 1) {
      const date = decaler(debutSemaine, index);
      if (date > jour) break;
      labels.push(libelleCourt(date));
      totalEquipe.push(
        lignes
          .filter((ligne) => ligne.jour === date)
          .reduce((somme, ligne) => somme + Number(ligne.minutes_travaillees), 0),
      );
      if (moi.role !== "admin") {
        serieMoi.push(
          lignes
            .filter(
              (ligne) =>
                ligne.jour === date && String(ligne.utilisateur_id) === String(moi.id),
            )
            .reduce((somme, ligne) => somme + Number(ligne.minutes_travaillees), 0),
        );
      }
    }

    return {
      date: jour,
      moi: moi.role === "admin" ? null : moiLigne,
      equipe,
      stats: statsDe(personnes),
      graphique: { labels, equipe: totalEquipe, moi: serieMoi },
    } satisfies TableauBord;
  },

  async equipe() {
    if (MODE_DEMO) return local(() => demo.equipe(compteDemo()));

    const jour = aujourdHui();
    const debut = lundiDeLaSemaine(jour);

    const [membresSource, lignes, lignesPointages, moi] = await Promise.all([
      appel<MembreSource[]>("equipe_membres", {}, "Impossible de lire l'équipe."),
      appel<LigneJournee[]>(
        "equipe_journees",
        { p_debut: debut, p_fin: jour },
        "Impossible de lire l'équipe.",
      ),
      appel<LignePointage[]>(
        "equipe_pointages",
        { p_debut: jour, p_fin: jour },
        "Impossible de lire l'équipe.",
      ),
      chargerMoi(),
    ]);

    const pointagesParPersonne = new Map<string, Pointage[]>();
    for (const ligne of lignesPointages) {
      const liste = pointagesParPersonne.get(ligne.utilisateur_id) ?? [];
      liste.push(versPointage(ligne));
      pointagesParPersonne.set(ligne.utilisateur_id, liste);
    }

    const journeeParPersonne = new Map<string, LigneJournee>();
    for (const ligne of lignes) {
      if (ligne.jour === jour) journeeParPersonne.set(ligne.utilisateur_id, ligne);
    }

    const membres: MembreEquipe[] = membresSource.map((membre) => {
      const ligne = journeeParPersonne.get(membre.utilisateur_id);
      const mesPointages = pointagesParPersonne.get(membre.utilisateur_id) ?? [];
      return {
        utilisateur_id: membre.utilisateur_id,
        nom: membre.nom,
        prenom: membre.prenom,
        etat: etatDe(mesPointages),
        minutes: Math.max(0, Math.round(Number(ligne?.minutes_travaillees ?? 0))),
        retard: ligne?.statut === "retard",
        heures_semaine:
          membre.heures_semaine !== null ? Number(membre.heures_semaine) : null,
      };
    });

    const labels: string[] = [];
    const moyenneEquipe: number[] = [];
    const serieMoi: number[] = [];

    for (let index = 0; index < 7; index += 1) {
      const date = decaler(debut, index);
      if (date > jour) break;
      labels.push(libelleCourt(date));
      const total = membresSource.length
        ? lignes
            .filter((ligne) => ligne.jour === date)
            .reduce((somme, ligne) => somme + Number(ligne.minutes_travaillees), 0) /
          membresSource.length
        : 0;
      const mesMinutes =
        lignes.find((ligne) => ligne.jour === date && ligne.utilisateur_id === moi.id)
          ?.minutes_travaillees ?? 0;
      moyenneEquipe.push(Math.round((total / 60) * 10) / 10);
      serieMoi.push(Math.round((Number(mesMinutes) / 60) * 10) / 10);
    }

    return {
      date: jour,
      presents: membres.filter((membre) => membre.etat !== "pas_pointe").length,
      retards: membres.filter((membre) => membre.retard).length,
      absents: membres.filter((membre) => membre.etat === "pas_pointe").length,
      membres,
      graphique: { labels, equipe: moyenneEquipe, moi: serieMoi },
    } satisfies Equipe;
  },

  async utilisateurs() {
    if (MODE_DEMO) return local(() => demo.utilisateurs());
    return appel<UtilisateurAdmin[]>(
      "admin_utilisateurs",
      {},
      "Impossible de lire les comptes.",
    );
  },

  async creerCompte(donnees: NouveauCompte) {
    if (MODE_DEMO) return local(() => demo.creerCompte(donnees));
    return appel<UtilisateurAdmin>(
      "admin_creer_utilisateur",
      {
        p_email: donnees.email,
        p_nom: donnees.nom,
        p_prenom: donnees.prenom,
        p_role: donnees.role,
        p_mot_de_passe: donnees.mot_de_passe,
        p_heures_semaine: donnees.heures_semaine,
        p_equipe_id: donnees.equipe_id,
      },
      "Création du compte impossible.",
    );
  },

  async modifierUtilisateur(
    id: Id,
    donnees: Partial<Omit<NouveauCompte, "email" | "mot_de_passe">> & { actif?: boolean },
  ) {
    if (MODE_DEMO) return local(() => demo.modifierUtilisateur(Number(id), donnees));

    const champs: Record<string, unknown> = {};
    if (donnees.prenom !== undefined) champs.prenom = donnees.prenom;
    if (donnees.nom !== undefined) champs.nom = donnees.nom;
    if (donnees.role !== undefined) champs.role = donnees.role;
    if (donnees.actif !== undefined) champs.actif = donnees.actif;
    if (donnees.heures_semaine !== undefined) champs.heures_semaine = donnees.heures_semaine;
    if ("equipe_id" in donnees) champs.equipe_id = donnees.equipe_id;

    return appel<UtilisateurAdmin>(
      "admin_modifier_utilisateur",
      { p_id: id, p_champs: champs },
      "Modification impossible.",
    );
  },

  async equipes() {
    if (MODE_DEMO) return local(() => demo.equipes());
    return appel<EquipeAdmin[]>(
      "admin_equipes",
      {},
      "Impossible de lire les équipes.",
    );
  },

  async creerEquipe(nom: string, responsableId: Id | null) {
    if (MODE_DEMO) return local(() => demo.creerEquipe(nom, responsableId));
    return appel<EquipeAdmin>(
      "admin_creer_equipe",
      { p_nom: nom, p_responsable_id: responsableId },
      "Création de l'équipe impossible.",
    );
  },

  async modifierEquipe(id: Id, champs: { nom?: string; responsable_id?: Id | null }) {
    if (MODE_DEMO) return local(() => demo.modifierEquipe(Number(id), champs));
    return appel<EquipeAdmin>(
      "admin_modifier_equipe",
      { p_id: id, p_champs: champs },
      "Modification de l'équipe impossible.",
    );
  },

  async parametres() {
    if (MODE_DEMO) return local(() => demo.parametres());
    return appel<Parametres>("lire_parametres", {}, "Impossible de lire les paramètres.");
  },

  async enregistrerParametres(donnees: Parametres) {
    if (MODE_DEMO) return local(() => demo.enregistrerParametres(donnees));

    return appel<Parametres>(
      "enregistrer_parametres",
      {
        p_heure_arrivee: donnees.heure_arrivee,
        p_seuil: donnees.seuil_retard_minutes,
        p_quota: donnees.quota_heures_defaut,
      },
      "Enregistrement des paramètres impossible.",
    );
  },
};

/** Identifiant du compte connecté en mode démo (jeton « demo:<id> »). */
function compteDemo(): number {
  const valeur = jeton() ?? "";
  const id = valeur.startsWith("demo:") ? Number(valeur.slice(5)) : Number.NaN;
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErreurApi(401, "Session de démonstration expirée, reconnectez-vous.");
  }
  return id;
}
