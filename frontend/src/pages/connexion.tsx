import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Lock, UserRound } from "lucide-react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { messageErreur } from "@/lib/api";
import { COMPTES_DEMO, MODE_DEMO } from "@/lib/demo";
import { accueilPour } from "@/lib/format";

export default function Connexion() {
  const { connexion, utilisateur } = useAuth();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [seSouvenir, setSeSouvenir] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  if (utilisateur) return <Navigate to={accueilPour(utilisateur.role)} replace />;

  async function soumettre(evenement: FormEvent) {
    evenement.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      await connexion(email, motDePasse);
    } catch (probleme) {
      setErreur(messageErreur(probleme));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-5 py-10 lg:max-w-5xl lg:flex-row lg:items-center lg:gap-16 lg:px-8">
      <aside className="hidden lg:block lg:w-[400px] lg:shrink-0">
        <Logo className="h-16 w-16" />
        <h1 className="mt-4 text-6xl leading-none tracking-wide">ChronoBizz</h1>
        <p className="mt-3 text-base leading-relaxed text-navy-soft">
          La badgeuse des PME : un bouton, des heures justes, aucun tableur à tenir.
        </p>
        <ul className="mt-8 space-y-3 text-sm font-medium text-navy">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange" />
            Pointage en un geste, pause comprise.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange" />
            Heures de la semaine calculées automatiquement.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange" />
            Les comptes sont créés par l'administrateur, jamais en libre-service.
          </li>
        </ul>
      </aside>

      <div className="w-full lg:max-w-md">
      <div className="flex flex-col items-center lg:hidden">
        <Logo className="h-14 w-14" />
        <h1 className="mt-2 text-center text-4xl leading-none tracking-wide">ChronoBizz</h1>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.32em] text-navy-soft">
          Connexion utilisateur
        </p>
      </div>

      <Card coupee className="mt-8 p-6">
        <h2 className="text-2xl">Connexion</h2>
        <p className="mb-5 text-sm text-navy-soft">Entrez vos informations d'accès</p>

        <form onSubmit={soumettre} className="space-y-4">
          <label htmlFor="identifiant" className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-navy">Identifiant</span>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-soft"
                aria-hidden="true"
              />
              <input
                id="identifiant"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(evenement) => setEmail(evenement.target.value)}
                placeholder="matricule ou email"
                className="champ pl-10"
              />
            </div>
          </label>

          <label htmlFor="mot-de-passe" className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-navy">Mot de passe</span>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-soft"
                aria-hidden="true"
              />
              <input
                id="mot-de-passe"
                type="password"
                autoComplete="current-password"
                required
                value={motDePasse}
                onChange={(evenement) => setMotDePasse(evenement.target.value)}
                placeholder="••••••••••"
                className="champ pl-10"
              />
            </div>
          </label>

          <label className="flex items-center gap-2 text-sm text-navy">
            <input
              type="checkbox"
              checked={seSouvenir}
              onChange={(evenement) => setSeSouvenir(evenement.target.checked)}
              className="h-4 w-4 accent-orange"
            />
            Se souvenir de moi
          </label>

          {erreur ? (
            <p role="alert" className="rounded-lg bg-red/10 px-3 py-2 text-sm font-medium text-red">
              {erreur}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={envoi}>
            {envoi ? "Connexion…" : "Se connecter"}
          </Button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-navy-soft">
        Les comptes sont créés par votre administrateur.
      </p>

      {MODE_DEMO ? (
        <div className="mt-6 rounded-xl border border-dashed border-orange/40 bg-orange/5 p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
            Mode démo · aucune base requise
          </p>
          <p className="mt-1 text-xs text-navy-soft">
            Cliquez sur un compte pour remplir le formulaire (données fictives).
          </p>
          <div className="mt-2 grid gap-2">
            {COMPTES_DEMO.map((compte) => (
              <button
                key={compte.email}
                type="button"
                onClick={() => {
                  setEmail(compte.email);
                  setMotDePasse(compte.motDePasse);
                }}
                className="flex items-center justify-between gap-2 rounded-lg bg-white/70 px-3 py-2 text-left text-xs
                  text-navy transition hover:bg-white"
              >
                <span className="truncate font-semibold">{compte.email}</span>
                <span className="shrink-0 text-[10px] uppercase tracking-wide text-navy-soft">
                  {compte.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      </div>
    </div>
  );
}
