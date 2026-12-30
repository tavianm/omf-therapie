# Phase 3 — Audit transactionnel d’OMF Thérapie

30 décembre 2026 · Révision locale `44c804a` de `.worktrees/reouverture-janvier-2027` · Node 22.23.2, Vitest 4.1.11, PostgreSQL 16.13.

**Deux anomalies reproduites sont à traiter avant de remanier les paiements.** Un reçu de paiement peut déclencher une confirmation après relecture d’un rendez-vous annulé ou en attente. Un appel répété à la fonction de consommation peut débiter deux avoirs pour une même séance. Ces essais utilisent uniquement des données fictives. Ils ne démontrent aucun incident sur un dossier réel.

## Résultats et portée

| Vérification | Résultat | Ce que cela établit |
|---|---|---|
| 24 fichiers unitaires ciblés | 306 réussites, 0 échec, 0 ignoré | Règles, services simulés et branches prévues par les tests du dépôt |
| Suite d’intégration du dépôt | 10 réussites, 0 échec, 0 ignoré | Comportement des avoirs sur PostgreSQL réel après application des migrations |
| Trois scénarios supplémentaires du gestionnaire Stripe | 1 conforme, 2 en échec | La relecture ne protège pas deux statuts incompatibles |
| Essais SQL supplémentaires | Créneaux, marge, report, unicité et retour arrière conformes. Double débit reproduit | Garanties de la base seule, sans passer par l’interface |

Les 14 tests d’origine du fichier Stripe ont été exécutés dans les 306 tests. Le filtre de la seconde passe les a exclus pour ne lancer que les trois cas supplémentaires. Les résultats des suites existantes et des essais exploratoires sont donc séparés.

## 1. Confirmation après un paiement tardif

**Priorité haute.** Dans `src/pages/api/stripe-webhook.ts:334–393`, la mise à jour attend un rendez-vous en attente de paiement. Si elle ne renvoie aucune ligne, le gestionnaire relit le dossier et vérifie la date de confirmation. La relecture ne vérifie pas que le rendez-vous est payé avant d’appeler le service de confirmation.

| Statut relu, confirmation absente | Appels attendus | Appels observés |
|---|---:|---:|
| `cancelled` | 0 | 1 |
| `payment_pending` | 0 | 1 |
| `payment_received`, identifiant concordant | 1 | 1 |

La fonction réelle `handlePaymentSucceeded` a été exécutée avec les doublures du dépôt. Le scénario suppose un événement de calendrier et un lien vidéo déjà enregistrés. On observe un appel au service simulé, sans émission de courriel. Le test ne passe pas par la réception HTTP d’un événement signé.

**Critère de correction.** Après relecture, autoriser la reprise de la confirmation uniquement pour une séance réglée avec une référence concordante. Séparer erreur de base, absence de dossier et paiement d’un rendez-vous annulé. Signaler ce dernier pour rapprochement sans réactiver la séance. Vérifier également deux événements simultanés et les échecs transitoires.

## 2. Deux débits pour une séance

**Priorité haute.** Sur une base neuve, créer un rendez-vous vidéo de 50 € avec `credit_applied = 5000` et deux avoirs disponibles de 50 € chacun. Exécuter deux fois `consume_credits` avec la même adresse fictive, le même identifiant de rendez-vous et 5 000 centimes. PostgreSQL accepte les deux appels. Les deux écritures de `credit_usages` totalisent **100 € pour 50 € attendus**. Une première expérience à 20 € a également donné 40 € débités.

L’index de la migration 008 interdit la répétition du couple avoir et rendez-vous. La seconde opération peut utiliser un autre avoir après épuisement du premier. La migration 020 verrouille les montants disponibles, ce qui ne suffit pas à reconnaître la répétition de la même demande. La consommation FIFO peut légitimement utiliser plusieurs avoirs lors d’un seul appel. Une contrainte unique sur le seul rendez-vous empêcherait ce cas légitime.

La route de création administrative appelle la fonction une fois après insertion (`src/pages/api/admin/appointments/index.ts:252–339`). L’essai reproduit un défaut de la fonction SQL en cas de répétition. Il ne prouve pas qu’un double clic dans l’interface reproduit cette répétition avec le même identifiant.

**Critère de correction.** Rendre la création et le débit atomiques. Identifier une opération logique de consommation et retourner son résultat lors d’une répétition identique. Un montant différent pour la même opération doit provoquer un conflit explicite. Tester les appels successifs et simultanés, un débit réparti sur plusieurs avoirs, puis une annulation et une restitution uniques.

## 3. Garanties vérifiées à conserver

| Cas | Observation |
|---|---|
| Deux insertions simultanées sur le même horaire | Pour chacune des dix paires de chaque campagne, une réussite et un rejet `scheduling_conflict` |
| Durée de 60 minutes et marge de 15 minutes | Début après 74 minutes refusé, après 75 minutes accepté |
| Proposition de report | Ancien et nouvel horaires bloqués, puis tous deux libérés à l’annulation du scénario |
| Même identifiant de paiement sur deux rendez-vous | Seconde écriture refusée par PostgreSQL, code 23505. Deux paiements distincts restent un cas à tester |
| Erreur imposée pendant l’émission de l’avoir d’annulation | Retour arrière complet. Statut payé, usage initial conservé, solde consommé inchangé |
| Restauration et annulation concurrentes | Les tests existants confirment une seule restitution, un seul gagnant et le rejet d’un statut périmé |
| Consommation par plusieurs rendez-vous | Ordre FIFO, absence d’écriture partielle si le solde manque, partage partiel et contention totale vérifiés |

Ces essais portent sur les contraintes de stockage. Ils ne valident pas les horaires d’ouverture de l’API, les codes HTTP ni la livraison des messages. Le report d’une séance payée sans nouveau débit reste à vérifier de bout en bout.

## 4. Ordre recommandé avant la refonte

1. Transformer les deux reproductions en tests permanents puis corriger la relecture du paiement et le débit répété. Conserver les protections SQL existantes.
2. Tester la route HTTP Stripe avec des événements de test, notamment paiement différé, réémission, identifiants divergents et erreur de lecture. Examiner la création administrative interrompue entre insertion et consommation.
3. Vérifier un report payé complet et l’évolution des deux créneaux. Simuler une modification Google entre consultation et réservation, puis une panne après création externe avant enregistrement local.
4. Suivre séparément la confirmation patient, l’information d’Oriane et l’état du calendrier. Tester une reprise qui n’envoie pas deux fois ce qui a déjà réussi.

Aucun paiement externe, appel Google authentifié ou envoi réel n’a été réalisé. Les essais SQL ont utilisé des conteneurs éphémères sans volume du cabinet, exposés uniquement sur la boucle locale. Le préambule local et les 19 migrations présentes de 001 à 020 ont été appliqués. La version effective des migrations en production n’a pas été vérifiée.

## Annexes

- [Cycle des rendez-vous et concurrence](cycle-rendez-vous.md)
- [Paiements et avoirs](paiements-avoirs.md)
- [Calendrier et notifications](calendrier-notifications.md)
- [Protocole reproductible et scénarios exécutés](protocole-transactionnel.md)
- [Recommandation V2](analyse-et-recommandation.md)
