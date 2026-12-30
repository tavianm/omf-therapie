# OMF Thérapie V2 — Dossier de conception

[Registre des décisions et des arbitrages V2](README.md)

**Orientation proposée** — garder le cabinet reconnaissable, livrer une première page d’accueil plus légère et conserver le système de rendez-vous en service pendant toute la migration. Les deux corrections financières de [l’issue #203](https://github.com/tavianm/omf-therapie/issues/203) sont livrables indépendamment de la V2.

| Pour décider de… | Document |
|---|---|
| La séparation entre vitrine, réservation et gestion | [Architecture cible](architecture-cible.md) |
| L’identité visuelle, les composants et les états | [Design system](design-system.md) |
| L’ordre des livraisons, la charge et les retours arrière | [Feuille de route](roadmap.md) |
| L’hébergement et le coût complet | [Infrastructure et coûts](audit-infrastructure-couts.md) |
| Les éléments qui justifient ces choix | [Recommandation et audits des phases 1 à 3](analyse-et-recommandation.md) |

## Première livraison visible

Reprendre la voix d’Oriane à la première personne, son portrait et la photographie de yoga existante. Comparer les deux cadrages avec les mêmes textes, les mêmes accès à la réservation et les mêmes mesures. Une proposition de texte à valider avec Oriane figure ci-dessous.

> **Oriane Montabonnet**
> Psychopraticienne à Castelnau-le-Lez
>
> Je vous accompagne en individuel, en couple ou en famille, à votre rythme.
>
> **Prendre rendez-vous** · Découvrir mon approche

Afficher à proximité les modalités « Au cabinet le mercredi et le jeudi · En vidéo le lundi, le mardi et le vendredi ». Le formulaire rappellera que le créneau est demandé puis confirmé par Oriane. Séparer cette information du message de confirmation définitive.

Tester à 390, 768 et 1 440 px les trois tâches « Trouver le prix d’une première séance individuelle », « Contacter Oriane sans réserver » et « Demander une séance au cabinet ». Relever la réussite sans aide, les hésitations et les retours en arrière. Vérifier également à 320 px et au clavier. Un essai avec l’équipe aide à repérer les défauts avant validation par des lecteurs extérieurs. Aucune validation utilisateur n’est encore acquise.

## Contrat de migration éditoriale

Le [relevé de référence](releve-seo.json) contient 27 pages. Pour chacune, garder une ligne de suivi avec URL, titre, paragraphes, images, texte alternatif, destination, lien entrant et validation éditoriale. Toute fusion de paragraphes ou réécriture substantielle demande une relecture. Le pilote conserve les URL et les contenus longs.

| Ensemble | Volume | Décision |
|---|---:|---|
| Accueil et présentation | 2 | Résumé et orientation en accueil, parcours complet sur `/a-propos/`. Conserver les ancres `#home`, `#about`, `#services`, `#process`, `#qualifications`, `#pricing`. |
| Services | 6 | Index et cinq pages dédiées. Préserver `/services/anxiete-montpellier/`. Corriger son lien vers `/#pricing`. |
| Blog | 13 | Index et douze articles avec mêmes slugs, dates, catégories et liens. Mettre la lecture avant les filtres sur mobile. |
| Contact et réservation | 2 | Téléphone et courriel activables, adresse complète et itinéraire accessibles sans carte. Préserver `/rendez-vous/` et ses quatre étapes. |
| Mentions, CGV, confidentialité, accessibilité | 4 | Réutiliser les textes validés. Revoir séparément les passages dépendants des services réellement utilisés. |

Conserver les redirections Netlify existantes, notamment `/Tarifs` vers `/#pricing` et `/Services` vers la thérapie individuelle. Exclure du sitemap la connexion, les deux administrations et les deux retours de parcours. Conserver les routes et les liens déjà envoyés aux patients. Vérifier les canoniques avec barre finale et le maintien de la protection des préversions.

## Décisions métier à ne pas perdre

- **Jours et lieux.** Utiliser les jours par mode de la révision `44c804a` et les coordonnées du cabinet EnCorps. Les disponibilités réelles restent conditionnées au planning. Une fermeture des demandes ne doit pas empêcher la gestion des rendez-vous existants.
- **Tarifs.** À 60 et 90 minutes, conserver respectivement 50/65 € en individuel, 75/90 € en couple et 85/100 € en famille. Le calcul actuel de `src/lib/pricing.ts` donne priorité au tarif manuel, puis au tarif solidaire de −10 €, puis à la première séance de −15 €. Les remises ne se cumulent pas. Tester 35 € pour une première séance individuelle de 60 minutes et 40 € si la remise solidaire est également retenue. Ne pas recalculer une séance historique.
- **Questions éditoriales ouvertes.** La carte famille mentionne le cabinet uniquement alors que le formulaire présente les modes séparément. La configuration de la carte solidaire contient « 5 x 50 minutes » alors que le parcours public propose 60 ou 90 minutes. Confirmer les règles avec Oriane avant de publier une nouvelle formulation. Maintenir le comportement existant en attendant.
- **Données patient.** Réexaminer la nécessité du motif détaillé et des coordonnées demandées avant de modifier le formulaire. L’ajout de notes cliniques, d’un export ou de facturation représente un changement de périmètre à décider séparément.

## Rapprochement avec les issues GitHub

Les tickets ci-dessous sont des points de départ. Le code et les essais récents priment sur un ancien diagnostic. Vérifier leur état et les changements déjà livrés avant chaque PR.

| Chantier | Tickets existants | Décision de conception |
|---|---|---|
| Paiements et avoirs | [#203](https://github.com/tavianm/omf-therapie/issues/203), [#179](https://github.com/tavianm/omf-therapie/issues/179), [#178](https://github.com/tavianm/omf-therapie/issues/178) | Corriger les deux défauts reproduits. Couvrir séparément le cas du rendez-vous créé sans écriture de débit et garantir les tests PostgreSQL en CI. |
| Environnement et migrations | [#182](https://github.com/tavianm/omf-therapie/issues/182), [#76](https://github.com/tavianm/omf-therapie/issues/76) | Reproduire le défaut du serveur local sur la révision de départ et valider une base jetable complète avant le pilote. |
| Accueil et navigation | [#78](https://github.com/tavianm/omf-therapie/issues/78), [#79](https://github.com/tavianm/omf-therapie/issues/79), [#80](https://github.com/tavianm/omf-therapie/issues/80) | Réutiliser ces tickets. Les huit composants de la préversion servent de référence pour la mesure. |
| SEO et dépendances | [#82](https://github.com/tavianm/omf-therapie/issues/82), [#83](https://github.com/tavianm/omf-therapie/issues/83) | Revalider les anciens constats par rapport aux 27 pages et aux imports actuels avant suppression. |
| Rendez-vous | [#69](https://github.com/tavianm/omf-therapie/issues/69), [#91](https://github.com/tavianm/omf-therapie/issues/91), [#92](https://github.com/tavianm/omf-therapie/issues/92) | Les essais SQL ont déjà montré un seul gagnant dans les courses testées. Comparer les critères restants de [#69](https://github.com/tavianm/omf-therapie/issues/69) avant d’ajouter une seconde protection. Couvrir le report puis découper la route par opération. |
| Poste de travail | [#145](https://github.com/tavianm/omf-therapie/issues/145), [#169](https://github.com/tavianm/omf-therapie/issues/169) | Comparer les fonctions déjà disponibles au périmètre décrit et valider le rafraîchissement après mutation. |
| Extensions éventuelles | [#142](https://github.com/tavianm/omf-therapie/issues/142), [#143](https://github.com/tavianm/omf-therapie/issues/143), [#144](https://github.com/tavianm/omf-therapie/issues/144), [#146](https://github.com/tavianm/omf-therapie/issues/146) | Décisions séparées pour les dossiers, exports, facturation et indicateurs. Hors estimation de la migration à fonctionnalités équivalentes. |

Aucun ticket existant n’a été fermé ni modifié pendant cette conception. Les fichiers décrivent une cible et des critères de recette. La mise en œuvre reste à réaliser.
