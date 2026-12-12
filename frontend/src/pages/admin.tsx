import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Settings, ShieldCheck, UserPlus, Users } from "lucide-react";

import { EnTete } from "@/components/entete";
import { Button } from "@/components/ui/button";
import { Card, CardTitre } from "@/components/ui/card";
import { Champ, Selecteur } from "@/components/ui/input";
import { Statut } from "@/components/ui/statut";
import {
  api,
  messageErreur,
  type EquipeAdmin,
  type NouveauCompte,
  type Role,
  type UtilisateurAdmin,
} from "@/lib/api";
import { roleLisible } from "@/lib/format";

const VIDE: NouveauCompte = {
  email: "",
  nom: "",
  prenom: "",
  role: "employe",
  mot_de_passe: "",
  heures_semaine: 35,
  equipe_id: null,
};

export default function Admin() {
  const [utilisateurs, setUtilisateurs] = useState<UtilisateurAdmin[]>([]);
  const [equipes, setEquipes] = useState<EquipeAdmin[]>([]);
  const [nouvelleEquipe, setNouvelleEquipe] = useState({ nom: "", responsable_id: "" });
  const [formulaire, setFormulaire] = useState<NouveauCompte>(VIDE);
  const [heures, setHeures] = useState<Record<string | number, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [liste, listeEquipes] = await Promise.all([
        api.utilisateurs(),
        api.equipes(),
      ]);
      setUtilisateurs(liste);
      setEquipes(listeEquipes);
      setHeures(
        Object.fromEntries(
          liste.map((utilisateur) => [utilisateur.id, String(utilisateur.heures_semaine ?? 35)]),
        ),
      );
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    }
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function creer(evenement: FormEvent) {
    evenement.preventDefault();
    setEnvoi(true);
    setErreur(null);
    setSucces(null);
    try {
      await api.creerCompte(formulaire);
      setSucces(`Compte créé pour ${formulaire.prenom} ${formulaire.nom}.`);
      setFormulaire(VIDE);
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    } finally {
      setEnvoi(false);
    }
  }

  async function enregistrerHeures(utilisateur: UtilisateurAdmin) {
    setErreur(null);
    setSucces(null);
    try {
      await api.modifierUtilisateur(utilisateur.id, {
        heures_semaine: Number(heures[utilisateur.id] ?? 35),
      });
      setSucces(`Contrat de ${utilisateur.prenom} mis à jour.`);
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    }
  }

  async function basculer(utilisateur: UtilisateurAdmin) {
    setErreur(null);
    setSucces(null);
    try {
      await api.modifierUtilisateur(utilisateur.id, { actif: !utilisateur.actif });
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    }
  }

  const responsables = utilisateurs.filter((utilisateur) => utilisateur.role === "responsable");
  const optionsResponsables = [
    { valeur: "", libelle: "Aucun responsable" },
    ...responsables.map((responsable) => ({
      valeur: String(responsable.id),
      libelle: `${responsable.prenom} ${responsable.nom}`,
    })),
  ];
  const optionsEquipes = [
    { valeur: "", libelle: "Aucune équipe" },
    ...equipes.map((equipe) => ({ valeur: String(equipe.id), libelle: equipe.nom })),
  ];

  async function creerUneEquipe(evenement: FormEvent) {
    evenement.preventDefault();
    setEnvoi(true);
    setErreur(null);
    setSucces(null);
    try {
      await api.creerEquipe(
        nouvelleEquipe.nom,
        nouvelleEquipe.responsable_id === "" ? null : nouvelleEquipe.responsable_id,
      );
      setSucces(`Équipe « ${nouvelleEquipe.nom.trim()} » créée.`);
      setNouvelleEquipe({ nom: "", responsable_id: "" });
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    } finally {
      setEnvoi(false);
    }
  }

  async function changerResponsable(equipe: EquipeAdmin, valeur: string) {
    setErreur(null);
    setSucces(null);
    try {
      await api.modifierEquipe(equipe.id, {
        responsable_id: valeur === "" ? null : valeur,
      });
      setSucces(`Responsable de « ${equipe.nom} » mis à jour.`);
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    }
  }

  async function rattacher(utilisateur: UtilisateurAdmin, valeur: string) {
    setErreur(null);
    setSucces(null);
    try {
      await api.modifierUtilisateur(utilisateur.id, {
        equipe_id: valeur === "" ? null : valeur,
      });
      setSucces(
        valeur === ""
          ? `${utilisateur.prenom} ${utilisateur.nom} n'est plus dans une équipe.`
          : `${utilisateur.prenom} ${utilisateur.nom} rejoint l'équipe.`
      );
      await charger();
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    }
  }

  return (
    <>
      <EnTete
        titre="Mon équipe"
        sousTitre="Comptes, rôles et contrats"
        action={
          <Link
            to="/parametres"
            className="flex items-center gap-1 text-xs font-semibold text-navy-soft hover:text-navy"
          >
            <Settings className="h-4 w-4" /> Paramètres
          </Link>
        }
      />

      {erreur ? (
        <p role="alert" className="mb-3 rounded-lg bg-red/10 p-3 text-sm text-red">
          {erreur}
        </p>
      ) : null}
      {succes ? (
        <p className="mb-3 rounded-lg bg-green/10 p-3 text-sm text-green">{succes}</p>
      ) : null}

      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="space-y-4">
      <Card>
        <div className="mb-3 flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-orange" aria-hidden="true" />
          <CardTitre>Nouveau compte</CardTitre>
        </div>

        <form onSubmit={creer} className="space-y-3">
          <Champ
            label="Email"
            type="email"
            required
            value={formulaire.email}
            onChange={(evenement) =>
              setFormulaire({ ...formulaire, email: evenement.target.value })
            }
            placeholder="prenom.nom@entreprise.fr"
          />
          <div className="grid grid-cols-2 gap-3">
            <Champ
              label="Prénom"
              required
              value={formulaire.prenom}
              onChange={(evenement) =>
                setFormulaire({ ...formulaire, prenom: evenement.target.value })
              }
            />
            <Champ
              label="Nom"
              required
              value={formulaire.nom}
              onChange={(evenement) =>
                setFormulaire({ ...formulaire, nom: evenement.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Selecteur
              label="Rôle"
              valeur={formulaire.role}
              onChange={(valeur) => setFormulaire({ ...formulaire, role: valeur as Role })}
              options={[
                { valeur: "employe", libelle: "Employé" },
                { valeur: "responsable", libelle: "Responsable" },
                { valeur: "admin", libelle: "Administrateur" },
              ]}
            />
            <Champ
              label="Heures / semaine"
              type="number"
              min={1}
              max={60}
              step={0.5}
              required
              value={formulaire.heures_semaine}
              onChange={(evenement) =>
                setFormulaire({ ...formulaire, heures_semaine: Number(evenement.target.value) })
              }
            />
          </div>
          <Selecteur
            label="Équipe"
            valeur={formulaire.equipe_id === null ? "" : String(formulaire.equipe_id)}
            onChange={(valeur) =>
              setFormulaire({ ...formulaire, equipe_id: valeur === "" ? null : valeur })
            }
            options={optionsEquipes}
          />
          <Champ
            label="Mot de passe provisoire"
            type="password"
            required
            minLength={8}
            value={formulaire.mot_de_passe}
            onChange={(evenement) =>
              setFormulaire({ ...formulaire, mot_de_passe: evenement.target.value })
            }
            aide="8 caractères minimum. À transmettre à l'employé."
          />
          <Button type="submit" className="w-full" disabled={envoi}>
            {envoi ? "Création…" : "Créer le compte"}
          </Button>
        </form>
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-5 w-5 text-orange" aria-hidden="true" />
          <CardTitre>Nouvelle équipe</CardTitre>
        </div>

        <form onSubmit={creerUneEquipe} className="space-y-3">
          <Champ
            label="Nom de l'équipe"
            required
            value={nouvelleEquipe.nom}
            onChange={(evenement) =>
              setNouvelleEquipe({ ...nouvelleEquipe, nom: evenement.target.value })
            }
            placeholder="Équipe Logistique"
          />
          <Selecteur
            label="Responsable"
            valeur={nouvelleEquipe.responsable_id}
            onChange={(valeur) =>
              setNouvelleEquipe({ ...nouvelleEquipe, responsable_id: valeur })
            }
            options={optionsResponsables}
          />
          <Button type="submit" className="w-full" disabled={envoi}>
            {envoi ? "Création…" : "Créer l'équipe"}
          </Button>
        </form>
      </Card>
      </div>

      <div>
      {equipes.length ? (
        <>
          <CardTitre className="mb-2 pl-1">Équipes</CardTitre>
          <ul className="mb-4 space-y-2">
            {equipes.map((equipe) => (
              <li key={equipe.id}>
                <Card className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-navy">{equipe.nom}</p>
                    <span className="text-[11px] text-navy-soft">
                      {equipe.nb_membres} membre{equipe.nb_membres > 1 ? "s" : ""}
                    </span>
                  </div>
                  <label className="mt-2 block">
                    <span className="mb-1 block text-[11px] font-semibold text-navy-soft">
                      Responsable
                    </span>
                    <select
                      className="champ h-9 text-sm"
                      value={equipe.responsable_id === null ? "" : String(equipe.responsable_id)}
                      onChange={(evenement) =>
                        void changerResponsable(equipe, evenement.target.value)
                      }
                    >
                      {optionsResponsables.map((option) => (
                        <option key={option.valeur} value={option.valeur}>
                          {option.libelle}
                        </option>
                      ))}
                    </select>
                  </label>
                </Card>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <CardTitre className="mb-2 pl-1">Utilisateurs</CardTitre>
      <ul className="space-y-2">
        {utilisateurs.map((utilisateur) => (
          <li key={utilisateur.id}>
            <Card className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy">
                    {utilisateur.prenom} {utilisateur.nom}
                  </p>
                  <p className="truncate text-xs text-navy-soft">{utilisateur.email}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-navy-soft">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {roleLisible(utilisateur.role)}
                  </p>
                </div>
                <Statut ton={utilisateur.actif ? "present" : "absent"}>
                  {utilisateur.actif ? "Actif" : "Désactivé"}
                </Statut>
              </div>

              {utilisateur.role !== "admin" ? (
                <label className="mt-3 block">
                  <span className="mb-1 block text-[11px] font-semibold text-navy-soft">
                    Équipe
                  </span>
                  <select
                    className="champ h-9 text-sm"
                    value={utilisateur.equipe_id === null ? "" : String(utilisateur.equipe_id)}
                    onChange={(evenement) => void rattacher(utilisateur, evenement.target.value)}
                  >
                    {optionsEquipes.map((option) => (
                      <option key={option.valeur} value={option.valeur}>
                        {option.libelle}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="mt-3 text-[11px] text-navy-soft">
                  Administrateur — hors équipe.
                </p>
              )}

              <div className="mt-3 flex items-end gap-2">
                <label className="flex-1">
                  <span className="mb-1 block text-[11px] font-semibold text-navy-soft">
                    Heures / semaine
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step={0.5}
                    value={heures[utilisateur.id] ?? "35"}
                    onChange={(evenement) =>
                      setHeures({ ...heures, [utilisateur.id]: evenement.target.value })
                    }
                    className="champ h-9 text-sm"
                  />
                </label>
                <Button
                  variante="secondaire"
                  className="h-9 px-3 text-xs"
                  onClick={() => void enregistrerHeures(utilisateur)}
                >
                  Contrat
                </Button>
                <Button
                  variante="fantome"
                  className="h-9 px-2 text-xs"
                  onClick={() => void basculer(utilisateur)}
                >
                  {utilisateur.actif ? "Désactiver" : "Réactiver"}
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      </div>
      </div>
    </>
  );
}
