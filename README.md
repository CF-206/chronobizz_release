# ChronoBizz

Badgeuse et suivi des heures de travail pour les petites et moyennes entreprises.
Projet transversal B2 EPSI — application web PWA, un seul dépôt : un front React
et une base Supabase distante.

> **Périmètre V1** : on compte des **heures effectuées** (journée, semaine, progression).
> La conversion en euros est prévue en v2.

## Ce que fait l'application

- **Connexion** par email et mot de passe (comptes applicatifs gérés en base). Aucune
  inscription publique : seul un administrateur crée les comptes.
- **Pointage en un bouton** : arrivée, départ en pause, reprise, départ. La séquence est
  vérifiée en base par la fonction `badger()`, pas dans le navigateur.
- **Heures effectuées** : aujourd'hui (avec l'intervalle en cours), cette semaine, quota
  du contrat, heures restantes.
- **Historique** des journées pointées avec statut (complet, retard, incomplet).
- **Progression** personnelle, comparaison avec soi-même.
- **Tableau de bord adapté au rôle** : l'employé voit son récapitulatif personnel ; le
  responsable voit son activité et un grand tableau des **membres de ses équipes** (états,
  horaires de pointage, heures du jour/semaine/mois, jours pointés, retards) ; l'admin voit
  les statistiques de toute l'entreprise et le récapitulatif de chaque salarié.
- **Espace administrateur séparé** : « Tableau de bord » et « Mon équipe » (créer/désactiver
  un compte, fixer les heures hebdomadaires, **créer des équipes, choisir leur
  responsable, y rattacher ou détacher des salariés**), plus les paramètres. L'admin ne
  pointe pas et ne voit pas les écrans employés (pointage, historique, progression).

## Stack

| Couche | Technologies |
|---|---|
| Front | React 18, Vite, TypeScript, Tailwind CSS, composants shadcn/ui, Recharts, manifeste PWA |
| Base et auth | Supabase (PostgreSQL, RLS, comptes et sessions gérés en base) |
| Données | Aucune durée stockée : tout se recalcule depuis `pointages` (vue `vue_journees`) |

Le front parle directement à Supabase avec la clé **publishable** (publique). Les tables
sont fermées (RLS sans politique, privilèges révoqués) : tout passe par des fonctions
Postgres `SECURITY DEFINER` qui vérifient un jeton de session. La clé `service_role`
n'intervient nulle part.

## Démarrage

```bash
cd frontend
cp .env.example .env.local     # puis renseigner VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```


| Élément | URL |
|---|---|
| Application | http://localhost:5173 |
| Projet Supabase | tableau de bord Supabase |

Sans clés Supabase, le front bascule en **mode démo** (données fictives en mémoire).
Pour l'activer explicitement malgré des clés présentes : `VITE_DEMO=1`.

### Base de données

Le schéma (tables `roles`, `equipes`, `utilisateurs` avec `equipe_id`, `sessions`,
`contrats`, `pointages`, `parametres`, vue `vue_journees`, fonctions d'accès
`connexion`, `moi`, `badger`, `equipe_*`, `admin_*`, comptes de départ) s'applique dans le
**SQL Editor** du projet Supabase. Il n'est pas versionné dans ce dépôt de release.
Aucun compte à créer dans Authentication : Supabase Auth n'est pas utilisé.

### Comptes de démonstration

Uniquement en mode démo (aucune clé Supabase) :

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@chronobizz.fr` | `Admin1234!` |
| Responsable | `claire.responsable@chronobizz.fr` | `Resp1234!` |
| Employé | `karim.employe@chronobizz.fr` | `Employe1234!` |

En mode Supabase, ce sont les mêmes comptes : le schéma les crée directement (mots de
passe hachés avec pgcrypto).

## Déploiement (Vercel)

Le dépôt se déploie tel quel : le fichier `vercel.json` à la racine installe et construit
`frontend/`, publie `frontend/dist` et réécrit toutes les routes vers `index.html` (le front
utilise `BrowserRouter`, sans quoi un rechargement sur `/pointage` renverrait une 404).

1. Importer le dépôt dans Vercel (**Add New… → Project**). Laisser **Root Directory** vide :
   `vercel.json` s'occupe du sous-dossier `frontend`.
2. Déclarer les variables d'environnement pour **Production** et **Preview** :
   `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API de Supabase).
   Vite les intègre au build : les modifier impose un redéploiement.
3. Déployer, puis vérifier la connexion avec un vrai compte Supabase.

Sans ces deux variables, le build réussit mais l'application part silencieusement en
**mode démo**. Aucune clé n'est versionnée (`.env*` est ignoré, seul `.env.example` est
suivi) et la seule clé utilisée par le front est la clé **publishable**, publique par
conception : les tables restent fermées côté Supabase.

Côté Supabase, rien à configurer : l'authentification passe par les RPC maison, pas par
Supabase Auth, donc aucune URL de redirection ni origine CORS à autoriser.

## Organisation du dépôt

```
frontend/src/
  pages/       un fichier par écran (connexion, pointage, historique, progression, équipe, admin, paramètres, profil)
  components/  coque, en-tête, logo, composants d'interface
  lib/         client Supabase, client de données typé, contexte d'authentification, formatage
doc/           système de design
vercel.json    build du front et réécritures SPA
```

## Documents

- `doc/design-system.md` — couleurs, typographies et formes retenues.

## Non couvert en V1

Justificatifs d'absence, conversion en euros, badge physique/QR, pointage hors-ligne,
notifications, export PDF, 2FA, congés.
