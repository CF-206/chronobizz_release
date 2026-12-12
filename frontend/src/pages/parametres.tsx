import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal, Users } from "lucide-react";

import { EnTete } from "@/components/entete";
import { Button } from "@/components/ui/button";
import { Card, CardTitre } from "@/components/ui/card";
import { Champ } from "@/components/ui/input";
import { api, messageErreur, type Parametres as Valeurs } from "@/lib/api";

export default function Parametres() {
  const [valeurs, setValeurs] = useState<Valeurs | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    api
      .parametres()
      .then(setValeurs)
      .catch((probleme) => setErreur(messageErreur(probleme)));
  }, []);

  async function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    if (!valeurs) return;
    setEnvoi(true);
    setErreur(null);
    setSucces(null);
    try {
      setValeurs(await api.enregistrerParametres(valeurs));
      setSucces("Paramètres enregistrés. Ils s'appliquent aux prochains pointages.");
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <>
      <EnTete titre="Paramètres" sousTitre="Règles de pointage de l'entreprise" />

      {erreur ? (
        <p role="alert" className="mb-3 rounded-lg bg-red/10 p-3 text-sm text-red">
          {erreur}
        </p>
      ) : null}
      {succes ? <p className="mb-3 rounded-lg bg-green/10 p-3 text-sm text-green">{succes}</p> : null}

      <Link to="/mon-equipe" className="mb-4 block">
        <Card className="flex items-center gap-3 p-3">
          <Users className="h-5 w-5 text-orange" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-navy">Gérer les comptes et les contrats</p>
            <p className="text-xs text-navy-soft">Créer un utilisateur, changer ses heures</p>
          </div>
        </Card>
      </Link>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-orange" aria-hidden="true" />
          <CardTitre>Règles de pointage</CardTitre>
        </div>

        {valeurs ? (
          <form onSubmit={enregistrer} className="space-y-3">
            <Champ
              label="Heure d'arrivée prévue"
              type="time"
              required
              value={valeurs.heure_arrivee}
              onChange={(evenement) => setValeurs({ ...valeurs, heure_arrivee: evenement.target.value })}
            />
            <Champ
              label="Tolérance avant retard (minutes)"
              type="number"
              min={0}
              max={120}
              required
              value={valeurs.seuil_retard_minutes}
              onChange={(evenement) =>
                setValeurs({ ...valeurs, seuil_retard_minutes: Number(evenement.target.value) })
              }
            />
            <Champ
              label="Quota par défaut (heures / semaine)"
              type="number"
              min={1}
              max={60}
              step={0.5}
              required
              value={valeurs.quota_heures_defaut}
              onChange={(evenement) =>
                setValeurs({ ...valeurs, quota_heures_defaut: Number(evenement.target.value) })
              }
              aide="Utilisé pour les comptes sans contrat personnalisé."
            />
            <Button type="submit" className="w-full" disabled={envoi}>
              {envoi ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </form>
        ) : (
          <p className="text-sm text-navy-soft">Chargement…</p>
        )}
      </Card>
    </>
  );
}
