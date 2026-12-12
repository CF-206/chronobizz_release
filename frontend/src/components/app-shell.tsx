import {
  BarChart3,
  Clock,
  LayoutDashboard,
  ListChecks,
  Settings,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { Logo } from "@/components/logo";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/api";
import { initiales, roleLisible } from "@/lib/format";

type Entree = { vers: string; libelle: string; icone: LucideIcon; roles: Role[] };

const ENTREES: Entree[] = [
  {
    vers: "/tableau-de-bord",
    libelle: "Tableau de bord",
    icone: LayoutDashboard,
    roles: ["employe", "responsable", "admin"],
  },
  { vers: "/mon-equipe", libelle: "Mon équipe", icone: Users, roles: ["admin"] },
  {
    vers: "/pointage",
    libelle: "Pointage",
    icone: Clock,
    roles: ["employe", "responsable"],
  },
  {
    vers: "/historique",
    libelle: "Historique",
    icone: ListChecks,
    roles: ["employe", "responsable"],
  },
  {
    vers: "/progression",
    libelle: "Progression",
    icone: BarChart3,
    roles: ["employe", "responsable"],
  },
  { vers: "/parametres", libelle: "Paramètres", icone: Settings, roles: ["admin"] },
  { vers: "/profil", libelle: "Profil", icone: UserRound, roles: ["employe", "responsable", "admin"] },
];

export function AppShell() {
  const { utilisateur } = useAuth();
  const role = utilisateur?.role ?? "employe";
  const entrees = ENTREES.filter((entree) => entree.roles.includes(role));

  return (
    <div
      className="mx-auto flex min-h-full w-full max-w-md flex-col bg-white/35 shadow-[0_0_60px_rgba(28,58,91,0.12)]
        sm:my-6 sm:min-h-0 sm:rounded-3xl
        lg:my-0 lg:max-w-[1240px] lg:flex-row lg:items-start lg:gap-6 lg:bg-transparent lg:py-8 lg:shadow-none"
    >
      <aside className="hidden lg:sticky lg:top-8 lg:block lg:w-60 lg:shrink-0">
        <div className="carte rounded-[18px] p-4">
          <div className="flex items-center gap-2">
            <Logo className="h-9 w-9" />
            <div>
              <p className="font-display text-xl font-bold uppercase leading-none tracking-wide text-navy">
                ChronoBizz
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy-soft">
                Suivi des heures
              </p>
            </div>
          </div>

          <nav aria-label="Navigation latérale" className="mt-6 space-y-1">
            {entrees.map(({ vers, libelle, icone: Icone }) => (
              <NavLink
                key={vers}
                to={vers}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-navy-soft transition",
                    "hover:bg-sky-light hover:text-navy",
                    isActive && "bg-orange/10 text-orange",
                  )
                }
              >
                <Icone className="h-5 w-5" strokeWidth={2} />
                {libelle}
              </NavLink>
            ))}
          </nav>

          {utilisateur ? (
            <div className="mt-6 flex items-center gap-2 rounded-xl bg-sky-light p-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                {initiales(utilisateur.prenom, utilisateur.nom)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-navy">
                  {utilisateur.prenom} {utilisateur.nom}
                </p>
                <p className="truncate text-[10px] text-navy-soft">{roleLisible(role)}</p>
              </div>
            </div>
          ) : null}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 px-4 pb-24 pt-6 lg:rounded-3xl lg:bg-white/55 lg:p-8 lg:pb-8 lg:shadow-[0_0_60px_rgba(28,58,91,0.10)]">
          <Outlet />
        </main>

        <nav
          aria-label="Navigation principale"
          className="sticky bottom-0 z-10 border-t-[1.5px] border-orange/40 bg-white/95 backdrop-blur lg:hidden"
        >
          <ul className="flex items-stretch justify-around">
            {entrees.map(({ vers, libelle, icone: Icone }) => (
              <li key={vers} className="flex-1">
                <NavLink
                  to={vers}
                  className={({ isActive }) =>
                    cn(
                      "relative flex flex-col items-center gap-1 py-2.5 text-navy-soft transition",
                      isActive && "text-orange",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icone className="h-6 w-6" strokeWidth={isActive ? 2.3 : 1.9} />
                      <span className="text-[11px] font-semibold">{libelle}</span>
                      {isActive ? (
                        <>
                          <span className="absolute inset-x-4 top-0 h-[3px] rounded-full bg-orange" />
                          <span className="absolute -top-[5px] h-[5px] w-[5px] rounded-full bg-orange" />
                        </>
                      ) : null}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
