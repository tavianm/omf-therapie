# OMF Thérapie V2 — Registre des décisions

**30 décembre 2026 · Lot 4 en cours · Branche `codex/v2-vitrine-statique`**

La refonte avance dans le dépôt existant. **Le choix de l’accueil reste ouvert.** Les audits décrivent la version examinée à leur rédaction. Ce registre permet de savoir ce qui a changé depuis.

## Décisions et motifs

| Réf. | État | Choix et raison | Référence |
|---|---|---|---|
| D01 | Retenu | Livrer par lots sur des branches dédiées du dépôt existant. Garder l’historique, les tests et les correctifs V1 accessibles pendant la refonte. | [Feuille de route](roadmap.md) |
| D02 | Retenu pour la vitrine | Générer les pages publiques avec Astro et réserver React aux interactions qui le justifient. Garder la réservation actuelle en service pendant les travaux. La réorganisation des services métier reste une cible. | [Architecture](architecture-cible.md) |
| D03 | Maintenu pour cette étape | Conserver Netlify et PostgreSQL managé. Avant tout changement, comparer facture annuelle, temps d’exploitation, migration, sauvegardes et restauration. Les économies restent à chiffrer. | [Coûts et hypothèses](audit-infrastructure-couts.md) |
| D04 | Mis en œuvre sur la branche | Centraliser cabinet, coordonnées et grille publique pour éviter les divergences entre articles, pages, devis et courriels. Conserver les montants historiques et les calculs en centimes. | [Lot 3, révision 3189c1b](implementation-01.md) |
| D05 | Règle conservée | Présentiel le mercredi et le jeudi à Castelnau-le-Lez, vidéo le lundi, le mardi et le vendredi, selon les disponibilités. Une demande attend la confirmation d’Oriane. | [Parcours patient](audit-parcours-patient.md) |
| D06 | Retenu | Préserver le nom d’Oriane, la feuille, les verts sauge, Cormorant Garamond, Inter et la voix personnelle. Garder les contenus, URL, ancres, liens patients et redirections existants pour assurer la continuité. | [Identité](design-system.md) · [Contrat éditorial](conception-v2.md) |
| D07 | En cours sur la branche | Vitrine Astro, navigation au clavier, tarifs près des actions de réservation, carte activée à la demande et favicon allégé. Réduire les chargements inutiles tout en conservant les informations pratiques. Les gains sont à mesurer. | [Critères du lot 4](roadmap.md) |
| D08 | Prototypes réalisés | Comparer quatre accueils complets sur une base commune. Les routes de comparaison sont exclues du build courant de production. A sert provisoirement à la racine de la branche. | [Comparatif et huit captures](prototypes-accueil.md) |

### 30 décembre 2026 — Ajout de D à la demande du porteur du projet

Le comparateur passe de trois à quatre versions. D permet de vérifier si le portrait crée un premier contact tout en facilitant ensuite la recherche d’un service. Les variantes A, B et C restent disponibles. La création de D est actée, le choix de l’accueil reste à valider. Voir les [captures et contrôles](prototypes-accueil.md).

### 2 janvier 2027 — Base de travail de la V2

Le porteur du projet a retenu `codex/v2-vitrine-statique`, modifications locales comprises, comme seule source pour la [mémoire AIDD](../../../memory/backlog.md). Cette règle évite de réintroduire les conventions d’anciennes branches de correctifs. Si une comparaison est nécessaire, utiliser uniquement `main`.

Les onze propositions de synchronisation ont été validées dans la conversation. Cette validation porte sur la documentation. Le choix de l’accueil reste ouvert entre A, B, C et D.

### 2 janvier 2027 — Codex uniquement

Le porteur du projet a précisé que seul Codex est utilisé. Cette décision remplace le raccordement de Claude Code proposé lors de la synchronisation. Seul `AGENTS.md` charge la mémoire AIDD. La présence de fichiers historiques ne justifie pas de configurer un autre assistant.

### 2 janvier 2027 — Consolidation documentaire validée par le porteur du projet

Le porteur du projet a demandé l’application des cinq étapes de l’audit. Les [décisions et preuves par constat](../../2027_01/2027_01_02_consolidation-documentaire/README.md) précisent les changements locaux. Les [guides](../../../../docs/README.md) portent les procédures, la mémoire AIDD résume les contraintes, les dossiers de tâches conservent les arbitrages. Les anciens guides sont archivés avec leur contexte pour éviter de perdre les motifs des choix historiques.

Cette décision concerne la documentation de la V2. Elle ne modifie ni la sélection de l’accueil, ni les règles de paiement, ni les environnements distants.

## Arbitrages à venir

| Sujet | Proposition | Validation attendue |
|---|---|---|
| Accueil | A conserve la photo de yoga, B présente Oriane, C propose cinq entrées par besoin. D conserve le portrait de B et place les raccourcis de C juste dessous. Cette quatrième proposition est disponible pour comparaison. | Choisir le parcours avec le porteur du projet et faire valider par Oriane le portrait, les formulations et les modalités affichées. |
| Recette | Trouver le prix d’une première séance individuelle, contacter Oriane sans réserver et demander une séance en cabinet. | Relever hésitations et réussite sans aide. Compléter clavier, zoom, Pa11y, métadonnées et mesures Lighthouse comparables avant de conclure le lot 4. |
| Offres | Vérifier si la famille est limitée au cabinet et si la mention solidaire « 5 × 50 minutes » est toujours valable. | Conserver les règles existantes jusqu’à clarification par Oriane. |
| Suite | Étendre le travail au contenu et au SEO, puis aux opérations métier, à la réservation, au poste de travail et à la stabilisation. | Reprendre les critères et les retours arrière des [lots 5 à 9](roadmap.md). Les éventuels exports, dossiers cliniques et outils de facturation demandent un arbitrage distinct. |

## Correctifs et reports hors refonte graphique

- **[Issue #203](https://github.com/tavianm/omf-therapie/issues/203)** — les correctifs de paiement tardif et de double débit des avoirs ont précédé le lot 3. Voir les [PR #204](https://github.com/tavianm/omf-therapie/pull/204), [#205](https://github.com/tavianm/omf-therapie/pull/205) et [#206](https://github.com/tavianm/omf-therapie/pull/206). Le porteur du projet a signalé l’application de la migration 021 en préproduction puis en production.
- **[PR #208](https://github.com/tavianm/omf-therapie/pull/208)** — le report d’une vidéo avec avoir partiel doit facturer le solde. Pour 65 € dont 20 € couverts, il reste 45 €. Correctif intégré au socle V2 par `f085885`.
- **[Issue #209](https://github.com/tavianm/omf-therapie/issues/209)** — désactivation automatique des anciens liens Stripe explicitement reportée. La correction du solde ne prouve pas l’invalidation d’un lien émis antérieurement.

## Tenue du dossier

À chaque arbitrage, ajouter une entrée datée avec le choix, son motif, les alternatives considérées, le responsable de la validation, les conséquences et la preuve disponible (capture, test, PR ou révision). Mettre à jour le document du lot en même temps. Si une décision change, citer celle qu’elle remplace et conserver le motif initial. Distinguer proposition, validation, réalisation sur branche et déploiement.

Les [analyses initiales](analyse-et-recommandation.md), le [dossier de conception](conception-v2.md) et les comptes rendus de lot conservent le détail. Les résultats d’un lot ne valent que pour la révision testée.
