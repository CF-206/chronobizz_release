/**
 * Mode démo : le front tourne avec des données fictives en mémoire.
 * Aucune base, aucun serveur Python n'est nécessaire.
 *
 * Actif par défaut. Pour repasser sur la vraie API :
 *   VITE_DEMO=0  (dans un fichier .env.local du dossier frontend)
 */

import type {
  Equipe,
  Etat,
  Jour,
  LigneTableau,
  JourSemaine,
  Moi,
  NouveauCompte,
  Parametres,
  Pointage,
  Resume,
  Semaine,
  TableauBord,
  TypePointage,
  EquipeAdmin,
  Id,
  UtilisateurAdmin,
} from "@/lib/api";
import { MODE_SUPABASE } from "@/lib/supabase";

/** Le mode démo s'efface dès que Supabase est configuré. */
export const MODE_DEMO = !MODE_SUPABASE;

type Compte = Omit<Moi, "id"> & { id: number; mot_de_passe: string; actif: boolean };

type EquipeDemo = EquipeAdmin & { id: number };

const equipesDemo: EquipeDemo[] = [{ id: 1, nom: "Équipe Claire", responsable_id: 2, nb_membres: 3 }];

function nbMembres(equipeId: number): number {
  return comptes.filter((c) => c.equipe_id === equipeId).length;
}

function versEquipe(equipe: EquipeDemo): EquipeAdmin {
  return { ...equipe, nb_membres: nbMembres(equipe.id) };
}

function versUtilisateur(compte: Compte): UtilisateurAdmin {
  return {
    id: compte.id, email: compte.email, nom: compte.nom, prenom: compte.prenom,
    role: compte.role, actif: compte.actif, equipe_id: compte.equipe_id,
    heures_semaine: compte.heures_semaine,
  };
}

const ENTREPRISE = "ChronoBizz SAS";

const comptes: Compte[] = [
  {
    id: 1,
    email: "admin@chronobizz.fr",
    prenom: "Sofia",
    nom: "Marchand",
    role: "admin",
    entreprise: ENTREPRISE,
    equipe_id: null,
    heures_semaine: 35,
    mot_de_passe: "Admin1234!",
    actif: true,
  },
  {
    id: 2,
    email: "claire.responsable@chronobizz.fr",
    prenom: "Claire",
    nom: "Reynaud",
    role: "responsable",
    entreprise: ENTREPRISE,
    equipe_id: 1,
    heures_semaine: 35,
    mot_de_passe: "Resp1234!",
    actif: true,
  },
  {
    id: 3,
    email: "karim.employe@chronobizz.fr",
    prenom: "Karim",
    nom: "Benali",
    role: "employe",
    entreprise: ENTREPRISE,
    equipe_id: 1,
    heures_semaine: 35,
    mot_de_passe: "Employe1234!",
    actif: true,
  },
  {
    id: 4,
    email: "lea.employe@chronobizz.fr",
    prenom: "Léa",
    nom: "Fontaine",
    role: "employe",
    entreprise: ENTREPRISE,
    equipe_id: 1,
    heures_semaine: 30,
    mot_de_passe: "Employe1234!",
    actif: true,
  },
  {
    id: 5,
    email: "hugo.employe@chronobizz.fr",
    prenom: "Hugo",
    nom: "Petit",
    role: "employe",
    entreprise: ENTREPRISE,
    equipe_id: null,
    heures_semaine: 20,
    mot_de_passe: "Employe1234!",
    actif: true,
  },
];

let parametres: Parametres = {
  heure_arrivee: "08:00",
  seuil_retard_minutes: 10,
  quota_heures_defaut: 35,
};

/** Bornes de test affichées sur l'écran de connexion. */
export const COMPTES_DEMO = [
  { email: "admin@chronobizz.fr", motDePasse: "Admin1234!", role: "Administrateur" },
  {
    email: "claire.responsable@chronobizz.fr",
    motDePasse: "Resp1234!",
    role: "Responsable",
  },
  { email: "karim.employe@chronobizz.fr", motDePasse: "Employe1234!", role: "Employé" },
];

const FUSEAU = "Europe/Paris";
const jourIso = new Intl.DateTimeFormat("fr-CA", { timeZone: FUSEAU });

function aujourdHui(): string {
  return jourIso.format(new Date());
}

function dateDecalee(jours: number): string {
  const date = new Date();
  date.setDate(date.getDate() + jours);
  return jourIso.format(date);
}

function decaler(date: string, jours: number): string {
  const valeur = new Date(`${date}T12:00:00`);
  valeur.setDate(valeur.getDate() + jours);
  return jourIso.format(valeur);
}

function jourDeLaSemaine(date: string): number {
  return new Date(`${date}T12:00:00`).getDay();
}

function lundiDeLaSemaine(date: string): string {
  return decaler(date, -((jourDeLaSemaine(date) + 6) % 7));
}

function libelleCourt(date: string): string {
  const texte = new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(
    new Date(`${date}T12:00:00`),
  );
  return `${texte.charAt(0).toUpperCase()}${texte.slice(1).replace(".", "")}`;
}

function heureEnMinutes(heure: string): number {
  const [h, m] = heure.split(":").map(Number);
  return h * 60 + (m || 0);
}

function minutesDuJour(horodatage: string): number {
  const date = new Date(horodatage);
  return date.getHours() * 60 + date.getMinutes();
}

function horodatage(date: string, minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${date}T${h}:${m}:00`;
}

type Creneau = { type: TypePointage; minutes: number };

const MOTIFS: Creneau[][] = [
  [
    { type: "arrivee", minutes: 480 },
    { type: "sortie_pause", minutes: 720 },
    { type: "retour_pause", minutes: 750 },
    { type: "depart", minutes: 975 },
  ],
  [
    { type: "arrivee", minutes: 490 },
    { type: "sortie_pause", minutes: 725 },
    { type: "retour_pause", minutes: 760 },
    { type: "depart", minutes: 1000 },
  ],
  [
    { type: "arrivee", minutes: 515 },
    { type: "sortie_pause", minutes: 735 },
    { type: "retour_pause", minutes: 770 },
    { type: "depart", minutes: 1020 },
  ],
  [
    { type: "arrivee", minutes: 480 },
    { type: "sortie_pause", minutes: 720 },
  ],
  [],
  [
    { type: "arrivee", minutes: 480 },
    { type: "sortie_pause", minutes: 720 },
    { type: "retour_pause", minutes: 750 },
    { type: "depart", minutes: 1080 },
  ],
];

let prochainId = 1;
const journees = new Map<string, Pointage[]>();

function graine(userId: number, date: string): number {
  return Number(date.replace(/-/g, "")) + userId * 97;
}

function pointagesDe(userId: number, date: string, sessionId: number): Pointage[] {
  const cle = `${userId}|${date}`;
  const deja = journees.get(cle);
  if (deja) return deja;

  const weekend = [0, 6].includes(jourDeLaSemaine(date));
  let motif = weekend ? [] : MOTIFS[graine(userId, date) % MOTIFS.length];

  if (date === aujourdHui() && motif.length) {
    // La journée en cours est volontairement inachevée pour montrer chaque état.
    if (userId === sessionId) {
      motif = motif.slice(0, Math.min(3, motif.length));
    } else {
      const etatVise = (userId * 13) % 4;
      if (etatVise === 0) motif = motif.slice(0, motif.length);
      else if (etatVise === 1) motif = motif.slice(0, Math.min(3, motif.length));
      else if (etatVise === 2) motif = motif.slice(0, Math.min(2, motif.length));
      else motif = [];
    }
  }

  const pointages: Pointage[] = motif.map((creneau) => ({
    id: prochainId++,
    jour: date,
    type: creneau.type,
    horodatage: horodatage(date, creneau.minutes),
    statut: "present",
  }));

  journees.set(cle, pointages);
  return pointages;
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

function estEnRetard(pointages: Pointage[]): boolean {
  const arrivee = pointages.find((pointage) => pointage.type === "arrivee");
  if (!arrivee) return false;
  return minutesDuJour(arrivee.horodatage) > heureEnMinutes(parametres.heure_arrivee) + parametres.seuil_retard_minutes;
}

function jourDe(userId: number, date: string, sessionId: number): Jour {
  const pointages = pointagesDe(userId, date, sessionId);
  const travaillees = minutesTravaillees(pointages);
  return {
    date,
    etat: etatDe(pointages),
    retard: estEnRetard(pointages),
    incomplet: pointages.length > 0 && !pointages.some((pointage) => pointage.type === "depart"),
    heures_travaillees_minutes: travaillees,
    heures_ecoulees_minutes: Math.max(travaillees, minutesEcoulees(pointages)),
    pointages,
  };
}

function compteDe(userId: number): Compte {
  const compte = comptes.find((element) => element.id === userId);
  if (!compte) throw new Error("Compte introuvable dans les données de démonstration.");
  return compte;
}

function semaineDe(userId: number, sessionId: number): Semaine {
  const aujourdHuiValeur = aujourdHui();
  const debut = lundiDeLaSemaine(aujourdHuiValeur);
  const jours: JourSemaine[] = [];
  let effectue = 0;

  for (let index = 0; index < 7; index += 1) {
    const date = decaler(debut, index);
    const futur = date > aujourdHuiValeur;
    const jour = jourDe(userId, date, sessionId);
    const minutes = futur ? 0 : jour.heures_travaillees_minutes;
    if (!futur) effectue += minutes;
    jours.push({
      jour: date,
      minutes,
      retard: jour.retard,
      incomplet: jour.incomplet,
      absent: futur || jour.pointages.length === 0,
    });
  }

  const heuresSemaine = compteDe(userId).heures_semaine;
  const quota = Math.round((heuresSemaine ?? parametres.quota_heures_defaut) * 60);

  return {
    debut,
    fin: decaler(debut, 6),
    quota_minutes: quota,
    effectue_minutes: effectue,
    restant_minutes: quota - effectue,
    jours,
  };
}

function visibles(): Compte[] {
  return comptes.filter((compte) => compte.actif);
}

/** Périmètre démo : admin = tous les non-admins, responsable = ses équipes. */
function compteVisible(userId: number): Compte[] {
  const session = compteDe(userId);
  if (session.role === "admin") return visibles().filter((c) => c.role !== "admin");
  if (session.role !== "responsable") return [];
  const miennes = equipesDemo.filter((e) => e.responsable_id === session.id).map((e) => e.id);
  return visibles().filter((c) => c.id === session.id || c.equipe_id !== null && miennes.includes(Number(c.equipe_id)));
}

export const demo = {
  connexion(email: string, motDePasse: string) {
    const compte = comptes.find(
      (element) => element.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!compte) {
      throw new Error(
        "Identifiant inconnu. En mode démo : admin@chronobizz.fr, claire.responsable@chronobizz.fr ou karim.employe@chronobizz.fr.",
      );
    }
    if (!motDePasse) throw new Error("Saisissez un mot de passe.");
    if (!compte.actif) throw new Error("Ce compte est désactivé par l'administrateur.");
    return { access_token: `demo:${compte.id}`, utilisateur: versMoi(compte) };
  },

  moi(userId: number) {
    return versMoi(compteDe(userId));
  },

  resume(userId: number): Resume {
    return {
      jour: jourDe(userId, aujourdHui(), userId),
      semaine: semaineDe(userId, userId),
    };
  },

  badger(userId: number, type: TypePointage | null): Pointage {
    const date = aujourdHui();
    const pointages = pointagesDe(userId, date, userId);
    const suite: Record<Etat, TypePointage | null> = {
      pas_pointe: "arrivee",
      en_poste: "sortie_pause",
      en_pause: "retour_pause",
      termine: null,
    };
    const choisi = type ?? suite[etatDe(pointages)];
    if (!choisi) throw new Error("La journée est déjà terminée pour ce compte.");

    const nouveau: Pointage = {
      id: prochainId++,
      jour: date,
      type: choisi,
      horodatage: new Date().toISOString(),
      statut: estEnRetard(pointages) ? "retard" : "present",
    };
    journees.set(`${userId}|${date}`, [...pointages, nouveau]);
    return nouveau;
  },

  historique(userId: number, jours: number): Jour[] {
    const liste: Jour[] = [];
    for (let index = 0; index < jours; index += 1) {
      const date = dateDecalee(-index);
      const jour = jourDe(userId, date, userId);
      if (jour.pointages.length) liste.push(jour);
    }
    return liste;
  },

  pointages(userId: number, debut: string, fin: string): Pointage[] {
    const liste: Pointage[] = [];
    let curseur = debut;
    let garde = 0;
    while (curseur <= fin && garde < 400) {
      liste.push(...pointagesDe(userId, curseur, userId));
      curseur = decaler(curseur, 1);
      garde += 1;
    }
    return liste;
  },

  equipe(userId: number): Equipe {
    const date = aujourdHui();
    const debut = lundiDeLaSemaine(date);
    const membres = compteVisible(userId).map((compte) => {
      const jour = jourDe(compte.id, date, userId);
      return {
        utilisateur_id: compte.id,
        nom: compte.nom,
        prenom: compte.prenom,
        etat: jour.etat,
        minutes: jour.heures_travaillees_minutes,
        retard: jour.retard,
        heures_semaine: compte.heures_semaine,
      };
    });

    const labels: string[] = [];
    const equipe: number[] = [];
    const moi: number[] = [];
    for (let index = 0; index < 7; index += 1) {
      const jourDate = decaler(debut, index);
      if (jourDate > date) break;
      labels.push(libelleCourt(jourDate));
      const total = membres.reduce((somme, membre) => {
        return somme + jourDe(membre.utilisateur_id, jourDate, userId).heures_travaillees_minutes;
      }, 0);
      const moyenne = membres.length ? total / membres.length / 60 : 0;
      equipe.push(Math.round(moyenne * 10) / 10);
      moi.push(
        Math.round((jourDe(userId, jourDate, userId).heures_travaillees_minutes / 60) * 10) / 10,
      );
    }

    return {
      date,
      presents: membres.filter((membre) => membre.etat !== "pas_pointe").length,
      retards: membres.filter((membre) => membre.retard).length,
      absents: membres.filter((membre) => membre.etat === "pas_pointe").length,
      membres,
      graphique: { labels, equipe, moi },
    };
  },

  tableauBord(userId: number): TableauBord {
    const date = aujourdHui();
    const debutSemaine = lundiDeLaSemaine(date);
    const debutMois = `${date.slice(0, 7)}-01`;
    const session = compteDe(userId);
    const equipeNonAdmin = session.role === "employe" ? [session] : compteVisible(userId);

    const personnes: LigneTableau[] = equipeNonAdmin.map((compte) => {
      let minutesSemaine = 0;
      let minutesMois = 0;
      let joursPointes = 0;
      let retards = 0;
      let curseur = debutMois;
      while (curseur <= date) {
        const jour = jourDe(compte.id, curseur, userId);
        if (jour.pointages.length) {
          joursPointes += 1;
          minutesMois += jour.heures_travaillees_minutes;
          if (curseur >= debutSemaine) minutesSemaine += jour.heures_travaillees_minutes;
          if (jour.retard) retards += 1;
        }
        curseur = decaler(curseur, 1);
      }

      const jour = jourDe(compte.id, date, userId);
      const heureDe = (type: TypePointage) =>
        jour.pointages.find((pointage) => pointage.type === type)?.horodatage ?? null;

      return {
        utilisateur_id: compte.id,
        nom: compte.nom,
        prenom: compte.prenom,
        email: compte.email,
        role: compte.role,
        actif: compte.actif,
        heures_semaine: compte.heures_semaine,
        etat: jour.etat,
        retard: jour.retard,
        arrivee: heureDe("arrivee"),
        pause: heureDe("sortie_pause"),
        depart: heureDe("depart"),
        minutes_jour: jour.heures_travaillees_minutes,
        minutes_semaine: minutesSemaine,
        minutes_mois: minutesMois,
        jours_pointes: joursPointes,
        retards,
      };
    });

    const moi =
      session.role === "admin"
        ? null
        : (personnes.find((personne) => personne.utilisateur_id === session.id) ?? null);
    const equipe =
      session.role === "employe"
        ? []
        : session.role === "admin"
          ? personnes
          : personnes.filter((personne) => personne.utilisateur_id !== session.id);

    const vises = personnes;
    const stats = {
      presents: vises.filter((personne) => personne.etat !== "pas_pointe").length,
      en_poste: vises.filter((personne) => personne.etat === "en_poste").length,
      en_pause: vises.filter((personne) => personne.etat === "en_pause").length,
      termines: vises.filter((personne) => personne.etat === "termine").length,
      absents: vises.filter((personne) => personne.etat === "pas_pointe").length,
      retards: vises.filter((personne) => personne.retard).length,
      minutes_jour: vises.reduce((somme, personne) => somme + personne.minutes_jour, 0),
      minutes_semaine: vises.reduce((somme, personne) => somme + personne.minutes_semaine, 0),
    };

    const labels: string[] = [];
    const totalEquipe: number[] = [];
    const serieMoi: number[] = [];
    for (let index = 0; index < 7; index += 1) {
      const jourDate = decaler(debutSemaine, index);
      if (jourDate > date) break;
      labels.push(libelleCourt(jourDate));
      totalEquipe.push(
        equipeNonAdmin.reduce(
          (somme, compte) =>
            somme + jourDe(compte.id, jourDate, userId).heures_travaillees_minutes,
          0,
        ),
      );
      if (session.role !== "admin") {
        serieMoi.push(jourDe(userId, jourDate, userId).heures_travaillees_minutes);
      }
    }

    return {
      date,
      moi,
      equipe,
      stats,
      graphique: { labels, equipe: totalEquipe, moi: serieMoi },
    };
  },

  utilisateurs(): UtilisateurAdmin[] {
    return comptes.map(versUtilisateur);
  },

  equipes(): EquipeAdmin[] {
    return equipesDemo.map(versEquipe);
  },

  creerEquipe(nom: string, responsableId: Id | null): EquipeAdmin {
    if (!nom.trim()) throw new Error("Le nom de l'équipe est obligatoire.");
    if (equipesDemo.some((e) => e.nom.toLowerCase() === nom.trim().toLowerCase())) {
      throw new Error("Une équipe porte déjà ce nom.");
    }
    const equipe: EquipeDemo = {
      id: Math.max(0, ...equipesDemo.map((e) => e.id)) + 1,
      nom: nom.trim(),
      responsable_id: responsableId === null ? null : Number(responsableId),
      nb_membres: 0,
    };
    equipesDemo.push(equipe);
    if (equipe.responsable_id !== null) compteDe(Number(equipe.responsable_id)).equipe_id = equipe.id;
    return versEquipe(equipe);
  },

  modifierEquipe(id: number, champs: { nom?: string; responsable_id?: Id | null }): EquipeAdmin {
    const equipe = equipesDemo.find((e) => e.id === id);
    if (!equipe) throw new Error("Équipe introuvable.");
    if (champs.nom !== undefined) equipe.nom = champs.nom.trim();
    if (champs.responsable_id !== undefined) {
      equipe.responsable_id = champs.responsable_id === null ? null : Number(champs.responsable_id);
      if (equipe.responsable_id !== null) compteDe(Number(equipe.responsable_id)).equipe_id = equipe.id;
    }
    return versEquipe(equipe);
  },

  creerCompte(donnees: NouveauCompte): UtilisateurAdmin {
    const email = donnees.email.trim().toLowerCase();
    if (!email.includes("@")) throw new Error("Cet email n'est pas valide.");
    if (comptes.some((compte) => compte.email.toLowerCase() === email)) {
      throw new Error("Un compte utilise déjà cet email.");
    }
    if (donnees.mot_de_passe.length < 8) {
      throw new Error("Le mot de passe provisoire doit contenir au moins 8 caractères.");
    }
    const compte: Compte = {
      id: Math.max(...comptes.map((element) => element.id)) + 1,
      email,
      prenom: donnees.prenom,
      nom: donnees.nom,
      role: donnees.role,
      entreprise: ENTREPRISE,
      equipe_id: donnees.equipe_id === null ? null : Number(donnees.equipe_id),
      heures_semaine: donnees.heures_semaine,
      mot_de_passe: donnees.mot_de_passe,
      actif: true,
    };
    comptes.push(compte);
    return versUtilisateur(compte);
  },

  modifierUtilisateur(
    id: number,
    donnees: Partial<Omit<NouveauCompte, "email" | "mot_de_passe">> & { actif?: boolean },
  ) {
    const compte = compteDe(id);
    if (donnees.prenom !== undefined) compte.prenom = donnees.prenom;
    if (donnees.nom !== undefined) compte.nom = donnees.nom;
    if (donnees.role !== undefined) compte.role = donnees.role;
    if (donnees.heures_semaine !== undefined) compte.heures_semaine = donnees.heures_semaine;
    if (donnees.actif !== undefined) compte.actif = donnees.actif;
    if ("equipe_id" in donnees) compte.equipe_id = donnees.equipe_id === null || donnees.equipe_id === undefined ? null : Number(donnees.equipe_id);
    return versUtilisateur(compte);
  },

  parametres() {
    return { ...parametres };
  },

  enregistrerParametres(donnees: Parametres) {
    parametres = { ...donnees };
    return { ...parametres };
  },
};

function versMoi(compte: Compte): Moi {
  return {
    id: compte.id,
    email: compte.email,
    nom: compte.nom,
    prenom: compte.prenom,
    role: compte.role,
    entreprise: compte.entreprise,
    equipe_id: compte.equipe_id,
    heures_semaine: compte.heures_semaine,
  };
}
