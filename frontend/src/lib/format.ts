/** Formatage en français, fuseau Europe/Paris, comme la règle RM-10. */

import type { Role } from "@/lib/api";

const FUSEAU = "Europe/Paris";

export function heures(minutes: number): string {
  const signe = minutes < 0 ? "−" : "";
  const absolu = Math.abs(Math.round(minutes));
  return `${signe}${Math.floor(absolu / 60)} h ${String(absolu % 60).padStart(2, "0")}`;
}

export function heureCourte(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: FUSEAU,
  }).format(new Date(iso));
}

export function jourLisible(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T12:00:00`);
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function jourCourt(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T12:00:00`);
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" }).format(date);
}

export function aujourdHui(): string {
  // fr-CA rend directement AAAA-MM-JJ.
  return new Intl.DateTimeFormat("fr-CA", { timeZone: FUSEAU }).format(new Date());
}

export function ilYaJours(jours: number): string {
  const date = new Date();
  date.setDate(date.getDate() - jours);
  return new Intl.DateTimeFormat("fr-CA", { timeZone: FUSEAU }).format(date);
}

export function initiales(prenom: string, nom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
}

export function roleLisible(role: string): string {
  if (role === "admin") return "Administrateur";
  if (role === "responsable") return "Responsable d'équipe";
  return "Employé";
}

/** Page d'accueil : l'admin gère les comptes, il ne pointe pas. */
export function accueilPour(role: Role): string {
  return role === "admin" ? "/tableau-de-bord" : "/pointage";
}

export function etatLisible(etat: string): string {
  switch (etat) {
    case "en_poste":
      return "En poste";
    case "en_pause":
      return "En pause";
    case "termine":
      return "Journée terminée";
    default:
      return "Pas pointé";
  }
}
