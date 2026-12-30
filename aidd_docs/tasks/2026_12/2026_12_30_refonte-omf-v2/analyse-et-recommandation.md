# OMF Thérapie V2 — Analyse de l’existant et recommandation

[Registre des décisions et des arbitrages V2](README.md)

30 décembre 2026 · Document de cadrage · Recommandation à valider avant réalisation

**Phase 4** — [Dossier de conception V2](conception-v2.md) et [feuille de route révisée](roadmap.md). L’estimation initiale de la section 9 est conservée pour historique. Le découpage révisé prévoit 17 à 30 jours pour la V2 et 3 à 6 jours pour les deux correctifs V1 de [l’issue #203](https://github.com/tavianm/omf-therapie/issues/203), soit 20 à 36 jours de travail au total.

**Mise à jour de phase 1** — [Audit illustré, vérification connectée et inventaire](audit-visuel-ux.md). Le planning actuel prévoit le cabinet mercredi et jeudi et la vidéo lundi, mardi et vendredi.

## Recommandation finale

**Phase 3** — [Audit transactionnel et scénarios reproduits](audit-transactionnel.md). Avant toute refonte du paiement, corriger la confirmation après relecture d’un statut incompatible et la consommation répétée d’avoirs distincts pour le même rendez-vous.

**Phase 2** — [Performances mesurées](audit-performances.md), [accessibilité](audit-accessibilite.md), [SEO et contenu](audit-seo-contenu.md), [architecture et dépendances](audit-architecture.md). Prioriser le favicon, la carte, le lien Tarifs et le clavier. Conserver la réservation actuelle comme référence de performance. La cible de JavaScript doit distinguer le site et les scripts tiers.

**Une V2 construite avec Astro, une vitrine presque entièrement statique, deux applications React ciblées, un backend métier modulaire et une base PostgreSQL managée.**

Les deux interfaces React couvrent la réservation et le poste de travail d’Oriane. Elles vivent dans le même dépôt Astro et partagent un seul déploiement. La vitrine peut être reconstruite en premier, pendant que le système de réservation existant continue de fonctionner.

Les cinq priorités, dans l’ordre, sont les suivantes.

1. Préserver l’identité d’Oriane et l’intégralité du contenu.
2. Centraliser toutes les informations modifiables.
3. Réduire drastiquement le JavaScript de la vitrine.
4. Rendre Oriane autonome dans la gestion quotidienne du cabinet.
5. Isoler et tester les règles métier complexes.

La réussite se mesure à des gestes concrets. Un tarif change en quelques minutes, une adresse se modifie à un seul endroit et une fermeture temporaire du cabinet ne demande aucun déploiement. Publier un article ne demande aucune connaissance de React. Une modification du calendrier laisse les pages de présentation intactes.

## 1. Périmètre et diagnostic

L’analyse s’appuie sur le `main` local au commit `46dde81`, la documentation du dépôt, le répertoire de travail `reouverture-janvier-2027` et le HTML public de la [préversion #201](https://deploy-preview-201--omf-therapy.netlify.app/). La préversion sert de référence éditoriale pour le cabinet EnCorps à Castelnau-le-Lez. Le `main` examiné indique encore Montpellier et suspend les nouvelles demandes. Il faudra figer la révision de référence avant de comparer les versions.

| Indicateur | Constat |
|---|---|
| Code sous `src/` sur le main local | 31 883 lignes, contenus compris |
| Dépendances directes de production | 28 dans `package.json` |
| Routes API et migrations | 19 fichiers TypeScript et 19 fichiers SQL |
| Contenu | 12 articles et 5 pages de services hors index |
| Accueil de la préversion | 8 composants React à hydrater |
| Administration | Deux entrées, `/mes-rdvs/` et `/poste-travail/` |

Le projet réunit une vitrine éditoriale et un logiciel de gestion de cabinet. Les risques de maintenance se concentrent sur la coordination des rendez-vous, des paiements, des avoirs, du calendrier et des notifications. Le blog et la présentation des services demandent beaucoup moins de logique.

| Fichier sur le main examiné | Lignes | Point à examiner |
|---|---:|---|
| `src/pages/api/appointments/[id].ts` | 1 704 | Séparer les opérations métier |
| `src/lib/google-calendar.ts` | 1 303 | Isoler les échanges avec Google et la reprise sur erreur |
| `BookingWizard.tsx` | 985 | Distinguer étapes, état et validation |
| `AppointmentCard.tsx` | 930 | Repérer les actions communes aux deux interfaces |
| `CreateAppointmentDrawer.tsx` | 779 | Comparer les règles de création manuelle et publique |
| `src/lib/notifications.ts` | 685 | Identifier les déclencheurs et les doublons possibles |

La taille aide à cibler la revue. Elle ne suffit pas à justifier une réécriture. Les exemples les plus concrets de maintenance répétée sont les tarifs présents dans la présentation et le calcul métier, les deux interfaces d’administration et la coexistence de plusieurs mécanismes d’envoi d’emails.

La documentation mentionne encore Astro 5 et la migration 008, alors que le manifeste déclare Astro 7 et que les migrations vont jusqu’à 020. La commande `db:reset` détruit le schéma et ne rejoue que la première migration. Prévoir une reconstruction reproductible sur base jetable avant toute évolution de schéma.

## 2. Identité, contenu et parcours public

Préserver la voix d’Oriane à la première personne, les photographies, la bienveillance des textes, les explications des accompagnements, les qualifications, les tarifs visibles et l’ancrage à Castelnau-le-Lez près de Montpellier. Conserver Cormorant Garamond pour les titres et Inter pour la lecture.

La direction visuelle proposée donne davantage de place au portrait d’Oriane, à la respiration entre les sections et à la lecture sur téléphone. Comparer le portrait à la photographie d’accueil actuelle avant de choisir. Limiter les animations et respecter les préférences de réduction du mouvement.

| Usage envisagé | Couleur |
|---|---|
| Fond principal | Ivoire `#FAF9F6` |
| Sections secondaires | Sauge claire `#E6EDE6` |
| Décoration | Sauge `#658465` |
| Titres et boutons | Vert profond `#364436` |
| Accents | Menthe `#D1E5DF` |
| Texte | Charbon `#26322C` |

Vérifier les contrastes réels, particulièrement sur les photos. La palette reste une proposition.

### Ordre proposé pour l’accueil

1. Présenter Oriane, le lieu et les possibilités de consultation. Proposer « Prendre rendez-vous » et « Découvrir mon approche ».
2. Orienter avec « Qu’est-ce qui vous amène aujourd’hui ? » vers les cinq accompagnements.
3. Expliquer l’approche et le parcours d’Oriane.
4. Décrire le déroulement de la première séance.
5. Afficher les tarifs, durées et modalités.
6. Présenter le cabinet, son accès et la téléconsultation.
7. Répondre aux questions fréquentes, puis proposer les derniers articles et le contact.

Conserver les textes longs sur les pages dédiées. Pour chaque paragraphe déplacé, consigner son URL de départ et sa destination. Conserver les ancres existantes utilisées par les liens de navigation.

## 3. Architecture proposée

Un monolithe modulaire permet de livrer chaque parcours progressivement avec un seul dépôt, une seule chaîne de tests et un seul déploiement.

```text
Vitrine Astro ─────────────── Markdown et configuration publique
Réservation React ──────┐
Poste de travail React ─┴── API Astro ── Opérations métier
                                          ├── PostgreSQL
                                          ├── Google Calendar
                                          ├── Stripe
                                          └── Emails
```

| Dossier | Responsabilité |
|---|---|
| `src/content/` | Blog, services, pages éditoriales et textes légaux en Markdown validé |
| `src/config/` | Données publiques du cabinet, navigation, praticienne, tarifs |
| `src/components/` | Composants communs, vitrine, réservation et administration |
| `src/pages/` et `src/layouts/` | Routage, composition, métadonnées et entrées API |
| `src/domain/` | Règles pures des rendez-vous, disponibilités, paiements et avoirs |
| `src/lib/` | Opérations serveur, accès aux données, authentification et intégrations |
| `src/emails/` | Modèles des messages |

Conserver TypeScript strict, Tailwind 4, Astro Content Collections, Zod, Better Auth, PostgreSQL, Stripe, Google Calendar, Resend, Vitest, Playwright et GitHub Actions. Garder les modules de `src/lib/` exclusivement côté serveur. Les composants client reçoivent uniquement les données publiques ou autorisées dont ils ont besoin.

### Vitrine statique

Générer en HTML la présentation, les services, les qualifications, les tarifs, le pied de page et les articles. Utiliser `details` pour la FAQ, un script léger pour le menu mobile et la recherche, un formulaire HTML relié à une API pour le contact. Conserver les images AVIF responsives. Mesurer le gain sur l’accueil avant de généraliser la conversion.

### Une source de vérité par information

Étendre le principe déjà engagé dans `src/config/cabinet.ts` sur la branche de réouverture. Une modification d’adresse doit mettre à jour le contact, le pied de page, les liens cartographiques, les emails concernés et les données structurées.

| Séance | 60 minutes | 90 minutes |
|---|---:|---:|
| Individuelle | 50 € | 65 € |
| Couple | 75 € | 90 € |
| Famille | 85 € | 100 € |

La grille examinée prévoit 15 € de réduction pour une première séance. Alimenter affichage, estimation, emails, administration et paiement depuis une grille commune. Le serveur recalcule le prix définitif et conserve le montant historique de chaque réservation. Si la grille passe en centimes, tester les conversions existantes de bout en bout pour éviter une multiplication par 100 en double.

Commencer avec Markdown. Ajouter un outil de publication uniquement si Oriane souhaite gérer directement les contenus et si le parcours de publication actuel lui pose problème.

## 4. Opérations métier à préserver

Extraire progressivement de la route principale les opérations de demande, confirmation, refus, annulation, report, report payé et enregistrement du règlement. Chaque route vérifie les droits et les entrées, appelle une opération puis traduit son résultat en réponse HTTP.

- Les séances au cabinet se règlent sur place. Stripe concerne la vidéo.
- Le statut `payment_received` couvre un règlement Stripe ou par avoir.
- Une annulation vidéo payée éligible génère un avoir interne. Les avoirs restent gérés par l’administration et consommés du plus ancien au plus récent.
- Un report payé conserve le règlement et ne déclenche aucun nouveau débit.
- Une opération répétée ou concurrente ne doit produire qu’un seul effet métier.
- Les changements indissociables sont transactionnels dans PostgreSQL. Prévoir une reprise des emails et synchronisations en erreur sans répéter la transaction métier.

Conserver les fonctions SQL et les tests existants tant que les nouveaux chemins ne démontrent pas les mêmes garanties. Distinguer dans le code le statut de la séance, le règlement et la synchronisation avant d’envisager une modification du schéma.

## 5. Un poste de travail pour Oriane

Prendre le Workbench comme candidat à l’interface unique. Comparer les deux interfaces sur les mêmes données fictives et conserver l’ancienne jusqu’à validation de la couverture fonctionnelle.

La vue « Aujourd’hui » regrouperait séances du jour, demandes à traiter, règlements attendus et anomalies de synchronisation. Les autres entrées couvriraient agenda, rendez-vous, patients, disponibilités, paiements et avoirs, puis paramètres.

Oriane devrait pouvoir fermer et rouvrir les demandes, bloquer des congés, ajouter un créneau, créer un rendez-vous manuel, déplacer une séance et gérer un avoir sans intervention technique. Déplacer le réglage `BOOKING_OPEN` vers un paramètre administrable, en conservant le contrôle serveur. Vérifier la cohérence du message public et du refus de nouvelles demandes, même si une page était déjà ouverte.

## 6. Dépendances, hébergement et coût

Garder Netlify et PostgreSQL managé dans un premier temps, avec des environnements de production et de test isolés. Comparer les offres à partir des factures, des volumes, des sauvegardes, des possibilités de restauration et du temps de maintenance. Vérifier les contraintes liées aux données effectivement recueillies avant toute décision d’hébergement.

| Option | Avantage | Coût à anticiper |
|---|---|---|
| Services managés actuels | Faible effort de migration | Abonnements et consommation |
| VPS autonome | Contrôle de l’infrastructure | Mises à jour, surveillance, sauvegardes et restauration |
| Solution hybride | Possibilité de déplacer un composant coûteux | Exploitation de plusieurs environnements |

Comparer le coût annuel complet en additionnant abonnements, consommation, heures de maintenance valorisées et migration amortie. À titre d’illustration, 15 € économisés par mois représentent 180 € par an. Les factures et consommations réelles restent à relever.

Examiner Framer Motion après conversion de la vitrine, EmailJS après centralisation de l’envoi côté serveur, Nodemailer pour le développement, puis les usages de Netlify Blobs, Sentry, React Hot Toast et HTML React Parser. Comparer SQL existant et Drizzle sur une opération représentative avant d’ajouter un ORM ou de retirer Supabase JS. La réduction envisagée de 25 à 40 % des dépendances reste une hypothèse. La suppression des responsabilités en double prime sur le nombre de paquets.

## 7. Référencement, performances et accessibilité

Préserver les URL de l’accueil, de la présentation, des cinq services, des articles, du contact et de la réservation. Porter une attention particulière à `/services/anxiete-montpellier/`. Conserver l’ancrage régional tout en indiquant précisément la commune du cabinet. Cartographier les redirections permanentes nécessaires, contrôler les liens, les titres, les descriptions, les URL canoniques, le sitemap et les données structurées. Vérifier l’exclusion des pages privées et des préversions de l’indexation.

| Indicateur | Cible initiale à confronter aux mesures |
|---|---:|
| Lighthouse Performance mobile | ≥ 95 |
| Lighthouse SEO et accessibilité | 100 chacun |
| LCP | < 2 s |
| CLS | < 0,1 |
| INP en usage réel, si disponible | < 200 ms |
| JavaScript initial compressé de la vitrine | < 30 Ko |
| Requêtes en base pour servir la vitrine | 0 |

Ces valeurs sont des objectifs. La déclaration publique signale l’absence d’audit RGAA complet. Prévoir les contrôles WCAG 2.1 AA du projet, Pa11y, une vérification manuelle du clavier, du zoom et de la lecture assistée. Un score automatisé seul ne démontre pas la conformité.

## 8. Audits à réaliser avant les décisions irréversibles

Les quatre investigations suivantes restent à effectuer. Elles doivent produire une référence réutilisable pour comparer l’existant et la V2.

| Investigation | Méthode | Décision attendue |
|---|---|---|
| Visuel et parcours | Captures à 390, 768 et 1440 px sur accueil, service, article, contact et réservation. Examiner le premier écran, la lecture, les tarifs, les erreurs, le clavier et le zoom. | Choisir les éléments à conserver, déplacer ou redessiner et vérifier la place du portrait. |
| Lighthouse | Même révision et même environnement, 3 à 5 passages par page en profils mobile et ordinateur, cache froid. Garder médianes, écarts, poids JS, images, polices et élément LCP. | Prioriser le poste réellement coûteux et ajuster les budgets. Mesurer séparément les interactions réelles. |
| Administration connectée | Compte de test et données fictives. Rejouer les tâches sur les deux interfaces, compter étapes, erreurs et fonctions absentes. Valider les usages fréquents avec Oriane. | Décider si le Workbench peut remplacer l’ancienne interface et chiffrer les écarts. |
| Tests transactionnels | Base isolée avec migrations complètes, Stripe en test, calendrier simulé et emails capturés localement. Vérifier les états finaux et les effets externes. | Fixer les garanties à conserver avant de déplacer le code métier. |

Commencer les deux premiers audits avant la maquette. Réaliser les deux suivants avant la fusion des administrations ou la modification des paiements. Pour chaque constat, consigner la révision, le scénario, la preuve, l’impact, la correction envisagée et le résultat après modification.

### Scénarios métier prioritaires

| Scénario | Résultat à vérifier |
|---|---|
| Deux demandes simultanées pour le même créneau | Aucun double engagement du créneau |
| Même événement Stripe reçu deux fois | Un seul règlement et aucune notification en double |
| Report d’une séance payée | Règlement conservé, aucun nouveau débit |
| Deux annulations simultanées | Une seule transition et montant d’avoir exact |
| Consommation concurrente d’un avoir | Aucun dépassement du solde, ordre FIFO respecté |
| Réservation fermée après ouverture du formulaire | Refus serveur cohérent avec le message public |
| Calendrier indisponible ou email en échec | État explicite et reprise sans doublon |
| Modification de tarif | Nouveau prix cohérent et historique intact |

Partir des [tests PostgreSQL existants](../../../../tests/integration/scheduling-credits.postgres.test.ts), qui couvrent déjà plusieurs cas de concurrence et d’avoirs. Vérifier que les tests ont effectivement tourné avec une base disponible. Réutiliser les [tests Playwright](../../../../e2e/) pour les parcours. Aucun test ne doit solliciter de vrais patients ou produire de paiement réel.

## 9. Mise en œuvre progressive et estimation

| Phase | Travail | Effort indicatif |
|---|---|---:|
| 0 | Inventorier contenus, fonctionnalités et règles | 1–2 jours |
| 1 | Concevoir la direction visuelle et les fondations | 2–3 jours |
| 2 | Reconstruire la vitrine et migrer les contenus | 3–5 jours |
| 3 | Centraliser les données et la configuration | 1–2 jours |
| 4 | Réorganiser le backend métier | 4–7 jours |
| 5 | Revoir la réservation | 3–5 jours |
| 6 | Unifier l’administration | 4–7 jours |
| 7 | Vérifier les parcours, l’accessibilité et le SEO, puis déployer | 3–5 jours |
| | **Estimation initiale** | **21–36 jours** |

Cette fourchette de développement est à réviser après les audits. Le coût des investigations approfondies et des écarts découverts reste à chiffrer. Chaque lot doit pouvoir être prévisualisé et annulé indépendamment. Livrer d’abord une page d’accueil statique branchée sur le parcours de réservation existant, puis comparer les résultats avant d’étendre la refonte.

Exécuter les contrôles locaux séquentiellement dans WSL avec `npm run test:low`, `npm run lint`, `npm run typecheck` puis `npm run build`. Ajouter les tests PostgreSQL sur base isolée, Playwright, la comparaison HTML et `npm run audit:a11y` sur serveur démarré avant chaque PR visuelle. Vérifier les anciennes URL et le parcours de réservation après déploiement.

## Repères dans le dépôt

- [Architecture](../../../memory/architecture.md) et [présentation du projet](../../../memory/project-brief.md)
- [Accueil](../../../../src/pages/index.astro), [tarifs affichés](https://github.com/tavianm/omf-therapie/blob/38e3af1e73f8fdd6430c64299d13bae1441f9811/src/components/home/PricingSection.tsx) et [calcul des prix](../../../../src/lib/pricing.ts)
- [Administration historique](../../../../src/pages/mes-rdvs.astro) et [poste de travail](../../../../src/pages/poste-travail.astro)
- [Infrastructure](../../../../docs/INFRA.md) et [migrations SQL](../../../../supabase/migrations/)
