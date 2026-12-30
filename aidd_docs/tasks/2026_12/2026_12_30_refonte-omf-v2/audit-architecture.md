# Audit des dépendances et de leur place dans l’architecture

Périmètre observé dans `.worktrees/reouverture-janvier-2027`, au 30 décembre 2026. Les versions ci-dessous sont les plages déclarées dans `package.json`. Les usages sont issus d’une recherche statique dans les imports et la configuration. Une absence d’import trouvé reste à confirmer avant suppression, notamment pour les outils invoqués par commande.

## Dépendances d’exécution et de compilation

| Dépendance | Version déclarée | Rôle et preuve |
|---|---|---|
| astro | ^7.3.2 | Génération et serveur, pages `src/pages/` et `astro.config.mjs` |
| @astrojs/netlify | ^8.2.5 | Adaptateur serveur Netlify, `astro.config.mjs` |
| @astrojs/react | ^6.0.5 | Intégration des îlots React, `astro.config.mjs` |
| @astrojs/sitemap | ^3.7.4 | Sitemap à la compilation, `astro.config.mjs` |
| @astrojs/partytown | ^2.1.7 | Aucun import trouvé dans la configuration ou `src/` |
| @tailwindcss/vite | ^4.3.3 | Compilation CSS, `astro.config.mjs` |
| react / react-dom | ^18.3.1 | Composants et rendu, notamment `src/components/` et `src/emails/` |
| framer-motion | ^11.18.2 | Navigateur, animations de `src/components/home/HeroSection.tsx` et autres sections |
| lucide-react | ^0.577.0 | Icônes des composants, `src/config/global.config.ts` |
| react-hot-toast | ^2.6.0 | Navigateur, notifications de `src/components/admin/PatientList.tsx` |
| html-react-parser | ^5.2.11 | Conversion HTML en composants dans `src/components/pricing/PriceCard.tsx` |
| date-fns | ^4.1.0 | Aucun import trouvé dans `src/` par recherche ciblée |
| @emailjs/browser | ^4.4.1 | Aucun import trouvé dans `src/` ni intégration Astro trouvée |
| @sentry/browser | ^9.47.1 | Navigateur, import dans `src/layouts/Layout.astro` |
| @sentry/node | ^9.47.1 | Serveur, `src/lib/sentry.server.ts` |
| @supabase/supabase-js | ^2.116.0 | Serveur, `src/lib/supabase.ts` |
| ws | ^8.21.3 | Transport utilisé par Supabase, même fichier |
| better-auth | ^1.7.4 | Authentification serveur, `src/lib/auth.server.ts` |
| pg | ^8.23.0 | Pool PostgreSQL pour l’authentification, même fichier |
| @types/pg | ^8.23.1 | Types du pilote, candidat au déplacement vers les dépendances de développement |
| googleapis | ^171.4.0 | Serveur, `src/lib/google-calendar.ts` et routes Google OAuth |
| stripe | ^22.6.2 | Serveur, `src/lib/stripe.ts` |
| @netlify/blobs | 10.7.13 | Cache serveur, import dynamique dans `src/lib/calendar-cache.ts` |
| @react-email/components | ^1.0.12 | Modèles d’e-mails, `src/emails/` |
| @react-email/render | ^2.0.8 | Rendu serveur des e-mails, `src/lib/resend.ts` |
| resend | ^6.28.0 | Envoi serveur, même fichier |
| nodemailer | ^9.1.1 | SMTP local, même fichier |

## Outils de développement

| Dépendances | Versions déclarées | Usage |
|---|---|---|
| @astrojs/check | ^0.9.10 | Vérification via `astro check` |
| @netlify/functions | ^5.2.0 | Types des fonctions dans `netlify/functions/` |
| @playwright/test | ^1.63.0 | Tests de bout en bout |
| @tailwindcss/typography | ^0.5.19 | Extension de styles, vérifier son activation CSS avant retrait |
| @types/nodemailer / @types/react / @types/react-dom / @types/ws | ^8.0.1 / ^18.3.28 / ^18.3.7 / ^8.18.1 | Vérification TypeScript |
| eslint / @eslint/js | ^9.39.2 | Analyse statique via `eslint .` |
| eslint-plugin-react-hooks / eslint-plugin-react-refresh / globals | ^5.2.0 / ^0.4.24 / ^15.15.0 | Configuration ESLint |
| lighthouse | ^12.8.2 | Commande `audit:lighthouse` |
| pa11y / pa11y-ci / pa11y-reporter-html | ^9.1.1 / ^4.1.0 / ^2.0.0 | Audit d’accessibilité et rapports |
| prettier / prettier-plugin-astro | ^3.9.6 / ^0.14.1 | Formatage |
| tailwindcss | ^4.3.3 | Compilation des styles |
| terser | ^5.51.2 | Outil de minification, activation à vérifier |
| typescript / typescript-eslint / typescript-language-server | ^5.9.3 / ^8.70.0 / ^5.3.0 | Types, lint et assistance éditeur |
| vite / vitest | ^8.3.0 / ^4.1.11 | Compilation et tests |

## Poids installé

Mesures des fichiers des répertoires directs sous `node_modules`, en Mio (1 048 576 octets), hors dépendances imbriquées. Ces tailles ne représentent ni le transfert HTTP ni le poids d’un déploiement. Les dépendances de développement n’ont pas été mesurées.

| Paquet | Mio |
|---|---:|
| astro | 2,89 |
| better-auth | 1,97 |
| @sentry/browser | 1,19 |
| @sentry/node | 1,13 |
| @supabase/supabase-js | 0,62 |
| @react-email/render | 0,18 |
| @netlify/blobs | 0,13 |
| @emailjs/browser | 0,05 |
| @astrojs/netlify / @astrojs/react / @astrojs/sitemap | 0,04 / 0,03 / 0,03 |
| @astrojs/partytown / @react-email/components / @tailwindcss/vite | 0,01 chacun |
| @types/pg | 0,02 |
| googleapis | 190,40 |
| lucide-react | 35,35 |
| stripe | 15,61 |
| date-fns | 10,40 |
| react-dom | 4,30 |
| framer-motion | 2,79 |
| nodemailer | 0,59 |
| html-react-parser | 0,46 |
| react | 0,30 |
| resend | 0,28 |
| react-hot-toast | 0,19 |
| ws | 0,14 |
| pg | 0,10 |

## Comparaison avec les transferts HTTP

Le [rapport de performance](audit-performances.md) mesure 134 Ko de corps de scripts du domaine sur l’accueil mobile, contre 345 Ko de scripts tous domaines au premier passage Lighthouse. Sur Contact, les scripts de carte ajoutent environ 454 Ko dans le contrôle navigateur. Traiter ces coûts avant de chercher un gain de navigation dans les 190 Mio de Google APIs installés sur disque. Un allègement du SDK serveur doit être évalué sur l’installation, la compilation et les fonctions déployées.

## Simplifications proposées

1. Vérifier les références de `@emailjs/browser`, `@astrojs/partytown` et `date-fns` dans les scripts et configurations avant retrait individuel. Les imports applicatifs ciblés sont absents. Confirmer par comparaison du verrouillage et des fonctions de contact et de suivi.
2. Examiner les contenus transmis à `PriceCard.tsx`. Si le HTML est limité à quelques éléments connus, des éléments React explicites permettraient de retirer `html-react-parser`. Vérifier le rendu de toutes les offres avant et après.
3. Étudier une intégration Google Calendar plus ciblée. `googleapis` est externalisé dans `astro.config.mjs` et utilisé aussi pour OAuth. Comparer les opérations de `google-calendar.ts` et des deux routes OAuth avant toute substitution, puis vérifier les délais, renouvellements et erreurs.
4. Examiner les animations des sections d’accueil utilisant `framer-motion`. Pour les transitions simples, comparer avec les utilitaires CSS, en conservant la réduction des animations et le comportement tactile. Mesurer les octets réellement chargés par page avant de conclure.
5. Conserver les deux SDK Sentry tant que leurs usages navigateur et serveur restent nécessaires. Comparer leur chargement par page et la couverture des erreurs avant de modifier leur initialisation.
6. Déplacer éventuellement `@types/pg` vers les outils de développement après vérification du processus de compilation Netlify. Le pilote `pg` reste requis par l’authentification.

Aucun test, navigateur, audit npm ou compilation exécuté pour cet inventaire. Les propositions restent à valider par des mesures et des contrôles fonctionnels ciblés.
