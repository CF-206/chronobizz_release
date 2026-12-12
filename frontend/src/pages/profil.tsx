import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut, Settings, Users } from "lucide-react";

import { EnTete } from "@/components/entete";
import { Button } from "@/components/ui/button";
import { Card, CardTitre } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { heures, initiales, roleLisible } from "@/lib/format";

export default function Profil() {
  const { utilisateur, deconnexion } = useAuth();
  const naviguer = useNavigate();

  if (!utilisateur) return null;

  function seDeconnecter() {
    void deconnexion();
    naviguer("/connexion", { replace: true });
  }

  return (
    <>
      <EnTete titre="Mon profil" sousTitre="Compte et contrat" />

      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <Card coupee className="mb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-navy font-display text-lg font-bold text-white">
            {initiales(utilisateur.prenom, utilisateur.nom)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-bold uppercase tracking-wide text-navy">
              {utilisateur.prenom} {utilisateur.nom}
            </p>
            <p className="text-sm text-navy-soft">{roleLisible(utilisateur.role)}</p>
          </div>
        </div>

        <dl className="mt-4 space-y-2 border-t border-navy/10 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-navy-soft">Entreprise</dt>
            <dd className="font-semibold text-navy">{utilisateur.entreprise}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-navy-soft">Email</dt>
            <dd className="truncate pl-3 font-semibold text-navy">{utilisateur.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-navy-soft">Contrat</dt>
            <dd className="font-semibold text-navy">
              {utilisateur.heures_semaine !== null
                ? `${heures(utilisateur.heures_semaine * 60)} / semaine`
                : "Non défini"}
            </dd>
          </div>
        </dl>
      </Card>

      <div>
      <CardTitre className="mb-2 pl-1">Raccourcis</CardTitre>
      <div className="space-y-2">
        {utilisateur.role !== "admin" ? (
          <Link to="/historique" className="block">
            <Card className="flex items-center gap-3 p-3">
              <CalendarDays className="h-5 w-5 text-orange" aria-hidden="true" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-navy">Mon historique</p>
                <p className="text-xs text-navy-soft">Toutes mes journées pointées</p>
              </div>
            </Card>
          </Link>
        ) : null}

        {utilisateur.role === "admin" ? (
          <>
            <Link to="/mon-equipe" className="block">
              <Card className="flex items-center gap-3 p-3">
                <Users className="h-5 w-5 text-orange" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-navy">Mon équipe</p>
                  <p className="text-xs text-navy-soft">Créer un utilisateur, ajuster ses heures</p>
                </div>
              </Card>
            </Link>
            <Link to="/parametres" className="block">
              <Card className="flex items-center gap-3 p-3">
                <Settings className="h-5 w-5 text-orange" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-navy">Paramètres</p>
                  <p className="text-xs text-navy-soft">Heure d'arrivée, tolérance, quota</p>
                </div>
              </Card>
            </Link>
          </>
        ) : null}
      </div>

      <Button variante="secondaire" className="mt-5 w-full" onClick={seDeconnecter}>
        <LogOut className="h-4 w-4" />
        Se déconnecter
      </Button>
      </div>
      </div>
    </>
  );
}
