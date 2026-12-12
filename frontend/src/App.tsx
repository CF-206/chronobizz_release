import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "@/components/app-shell";
import { Logo } from "@/components/logo";
import { AuthProvider, useAuth } from "@/lib/auth";
import type { Role } from "@/lib/api";
import { accueilPour } from "@/lib/format";
import Admin from "@/pages/admin";
import Connexion from "@/pages/connexion";
import TableauDeBord from "@/pages/equipe";
import Historique from "@/pages/historique";
import Parametres from "@/pages/parametres";
import Pointage from "@/pages/pointage";
import Profil from "@/pages/profil";
import Progression from "@/pages/progression";

function EcranChargement() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3">
      <Logo className="h-12 w-12" />
      <p className="font-display text-lg uppercase tracking-widest text-navy-soft">Chargement…</p>
    </div>
  );
}

function Protege({ children }: { children: ReactNode }) {
  const { utilisateur, chargement } = useAuth();
  if (chargement) return <EcranChargement />;
  if (!utilisateur) return <Navigate to="/connexion" replace />;
  return <>{children}</>;
}

function Accueil() {
  const { utilisateur } = useAuth();
  // Protege garantit un utilisateur connecté.
  return <Navigate to={accueilPour(utilisateur?.role ?? "employe")} replace />;
}

function SelonRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { utilisateur } = useAuth();
  if (!utilisateur) return <Navigate to="/connexion" replace />;
  if (!roles.includes(utilisateur.role)) return <Navigate to={accueilPour(utilisateur.role)} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/connexion" element={<Connexion />} />

          <Route
            element={
              <Protege>
                <AppShell />
              </Protege>
            }
          >
            <Route index element={<Accueil />} />
            <Route
              path="/pointage"
              element={
                <SelonRole roles={["employe", "responsable"]}>
                  <Pointage />
                </SelonRole>
              }
            />
            <Route
              path="/historique"
              element={
                <SelonRole roles={["employe", "responsable"]}>
                  <Historique />
                </SelonRole>
              }
            />
            <Route
              path="/progression"
              element={
                <SelonRole roles={["employe", "responsable"]}>
                  <Progression />
                </SelonRole>
              }
            />
            <Route path="/profil" element={<Profil />} />
            <Route
              path="/tableau-de-bord"
              element={
                <SelonRole roles={["employe", "responsable", "admin"]}>
                  <TableauDeBord />
                </SelonRole>
              }
            />
            <Route
              path="/mon-equipe"
              element={
                <SelonRole roles={["admin"]}>
                  <Admin />
                </SelonRole>
              }
            />
            {/* Anciennes adresses, conservées pour les liens existants. */}
            <Route path="/equipe" element={<Navigate to="/tableau-de-bord" replace />} />
            <Route path="/admin" element={<Navigate to="/mon-equipe" replace />} />
            <Route
              path="/parametres"
              element={
                <SelonRole roles={["admin"]}>
                  <Parametres />
                </SelonRole>
              }
            />
          </Route>

          <Route path="*" element={<Accueil />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
