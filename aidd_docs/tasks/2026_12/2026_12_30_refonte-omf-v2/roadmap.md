# Feuille de route OMF V2

[Registre des décisions et des arbitrages V2](README.md)

30 décembre 2026 · Proposition de livraison après les phases 1 à 3

Les deux corrections V1 de [l’issue 203](https://github.com/tavianm/omf-therapie/issues/203) sont indépendantes et prioritaires. Les livrer séparément avant la refonte des paiements. Les lots suivants restent sur Astro et conservent la réservation existante jusqu’à validation de son remplaçant.

Les charges sont exprimées en jours de travail effectif d’une personne, revue et tests ciblés compris. Les bornes dépendent surtout des intégrations et de la couverture fonctionnelle à compléter. Elles excluent les délais de validation métier, les abonnements et la migration d’hébergement.

## Lots de livraison

### 1 — V1 · Confirmation après paiement tardif · 1–2 j

Dépendance : aucune. Corriger la reprise après relecture dans le webhook Stripe. Vérifier le statut payé et la référence concordante avant confirmation. Distinguer dossier absent, erreur de lecture et paiement d’une séance annulée. Prévoir un signal de rapprochement pour ce dernier cas.

Acceptation : les reproductions de la phase 3 deviennent des tests permanents. Une séance annulée ou en attente ne déclenche aucun envoi. Un paiement concordant permet la reprise sans double notification. Couvrir les événements simultanés et les erreurs transitoires sur des données fictives.

Retour arrière : rétablir le déploiement précédent si nécessaire, surveiller les événements concernés et conserver le rapprochement manuel pour éviter une confirmation indue. Aucun changement de schéma.

Charge : modification localisée, avec tests de relecture et de concurrence.

### 2 — V1 · Consommation répétée des avoirs · 2–4 j

Dépendance : aucune vis-à-vis du lot 1. Identifier la demande logique de consommation et rendre atomiques la création administrative et le débit. Une répétition identique retourne le résultat initial. Un montant différent pour la même opération produit un conflit explicite. Conserver la consommation FIFO répartie sur plusieurs avoirs.

Acceptation : deux appels successifs ou simultanés pour 50 € ne débitent que 50 €, même avec deux avoirs disponibles. Vérifier répartition, solde insuffisant, annulation et restitution uniques. Tester sur PostgreSQL jetable ainsi que la création administrative interrompue.

Retour arrière : migration additive compatible avec la version précédente, déploiement coordonné du serveur et de SQL. En cas d’incident suspendre les consommations concernées et rapprocher les écritures avant correction. Ne pas supprimer les écritures financières.

Charge : conception de l’identité d’opération, transaction SQL et tests de concurrence.

### 3 — Référence de livraison et données publiques · 1–2 j

Dépendance : lots 1 et 2 livrés. Fixer la révision éditoriale de référence, inventorier URL, ancres, contenus et informations du cabinet. Centraliser adresse et tarifs avec conversions explicites entre euros et centimes, sans modifier les montants historiques.

Acceptation : une modification de configuration se reflète dans les vues et calculs concernés. Les URL et textes de référence sont conservés. Comparer les tarifs affichés, calculés et envoyés.

Retour arrière : restaurer la configuration précédente, sans migration des rendez-vous.

Charge : inventaire déjà disponible et rapprochement des sources existantes.

### 4 — Vitrine statique et accueil · 3–5 j

Dépendance : lot 3. Convertir d’abord l’accueil en HTML Astro, puis les services et éléments communs. Conserver portrait, voix, liens et contenus. Traiter favicon, lien Tarifs, navigation clavier et carte chargée sur demande. Garder la réservation actuelle.

Acceptation : contrôle à 390, 768 et 1440 px, clavier et zoom, audit Pa11y, vérification des liens et métadonnées. Comparer les médianes Lighthouse et le JavaScript propre au site à la référence. Vérifier les scripts tiers séparément.

Retour arrière : rétablir les composants de vitrine précédents par déploiement. Conserver les URL publiques.

Charge : conversion des composants et contrôle visuel des pages représentatives.

### 5 — Extension éditoriale et SEO · 2–3 j

Dépendance : lot 4. Étendre les composants validés aux articles, contact et pages secondaires. Préserver les données structurées et les URL canoniques, contrôler sitemap et redirections nécessaires.

Acceptation : inventaire des pages couvert, aucun lien interne cassé, contenu et référencement comparés à la référence. Formulaire de contact validé sur environnement de test. Audit d’accessibilité avant fusion.

Retour arrière : remettre les gabarits précédents et annuler les seules redirections ajoutées par ce lot.

Charge : réutilisation des gabarits avec vérification des cas éditoriaux particuliers.

### 6 — Opérations métier et reprise · 3–5 j

Dépendance : corrections V1 et protocole transactionnel stabilisé. Extraire par opération les règles de confirmation, refus, annulation, report et report payé. Garder les contrôles d’accès dans les routes. Distinguer statut, règlement et synchronisation. Prévoir la reprise des notifications et échanges calendrier.

Acceptation : scénarios de phase 3 conservés, report payé sans nouveau débit, panne externe suivie d’une reprise sans doublon. Tests d’intégration sur base isolée et événements Stripe de test.

Retour arrière : basculer chaque opération vers son chemin précédent tant que les contrats restent compatibles. Conserver les traces nécessaires au rapprochement.

Charge : extraction progressive et vérification des effets externes.

### 7 — Réservation · 3–5 j

Dépendance : lot 6. Simplifier les étapes, validations et erreurs du formulaire. Vérifier côté serveur les disponibilités et l’ouverture des demandes, même après affichage du formulaire.

Acceptation : parcours cabinet et vidéo sur données fictives, paiement de test, créneau pris entre consultation et demande, fermeture des demandes et reprise après erreur. Vérifier clavier, mobile et messages. Comparer au parcours actuel.

Retour arrière : remettre le formulaire précédent sur la même URL, avec contrats API compatibles.

Charge : état du formulaire, validation et essais de bout en bout.

### 8 — Poste de travail · 3–6 j

Dépendance : lot 6. Comparer les tâches des deux interfaces sur les mêmes données fictives. Compléter le poste de travail par étapes, avec accueil Aujourd’hui, agenda, patients, disponibilités, règlements et avoirs. Rendre administrable l’ouverture des demandes avec contrôle serveur.

Acceptation : Oriane peut traiter une demande, bloquer des congés, créer et déplacer une séance et gérer un avoir. Droits vérifiés pour chaque route. Comparer les fonctions et faire valider les tâches avant retrait de l’ancienne interface.

Retour arrière : conserver l’accès à l’administration historique et les contrats compatibles jusqu’à validation. Restaurer l’accès principal si une tâche manque.

Charge : écarts fonctionnels et validation des usages réels rendent ce lot plus variable.

### 9 — Stabilisation et déploiement · 2–4 j

Dépendance : lots 5, 7 et 8. Vérifier parcours complets, accessibilité, performances et SEO. Examiner les dépendances devenues inutiles et retirer seulement celles dont les usages ont disparu. Préparer déploiement et surveillance.

Acceptation : contrôles séquentiels du dépôt, tests PostgreSQL isolés, Playwright et audit Pa11y sur serveur. Comparer les mesures à la référence et documenter les écarts. Vérifier après déploiement les anciennes URL et les parcours sans données réelles.

Retour arrière : redéployer la version validée précédente. Vérifier la compatibilité des migrations avant bascule et conserver les sauvegardes.

Charge : campagne transversale et marge pour corrections mineures.

## Charge et séquencement

Voir le [rapprochement avec les issues ouvertes](conception-v2.md) avant de créer de nouveaux tickets. Le chiffrage V2 seul est de 17 à 30 jours. Il suppose la réutilisation de la base, des interfaces et des tests existants. Rechiffrer après le pilote si les reprises des services externes ou l’unification des deux administrations demandent des fonctionnalités supplémentaires.

| Périmètre | Charge |
|---|---:|
| Corrections V1, lots 1 et 2 | 3–6 j |
| Vitrine et données, lots 3 à 5 | 6–10 j |
| Métier et interfaces, lots 6 à 8 | 9–16 j |
| Stabilisation, lot 9 | 2–4 j |
| **Total** | **20–36 j** |

Les lots 1 et 2 peuvent être préparés indépendamment. Après leur livraison, la vitrine peut avancer pendant la préparation des opérations métier. La réservation et le poste de travail dépendent de ces opérations. Les fourchettes additionnent les efforts sans présumer du délai calendaire ni d’une exécution parallèle.

Chaque PR doit préciser sa preuve d’acceptation, ses dépendances et la procédure de retour arrière. Avant une PR visuelle, exécuter l’audit d’accessibilité demandé par le dépôt. Exécuter les contrôles complets séquentiellement pour protéger la mémoire WSL. Réviser l’estimation après chaque lot si les écarts dépassent les hypothèses. Une évolution d’hébergement ou un nouvel outil éditorial ferait l’objet d’un chiffrage séparé.
