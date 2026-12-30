# Architecture cible OMF V2

[Registre des décisions et des arbitrages V2](README.md)

Document de conception, phase 4. Cette cible est une proposition à valider ; elle ne décrit pas une implémentation déjà réalisée. Elle s’appuie sur les audits des phases 1 à 3, notamment [l’analyse et recommandation](analyse-et-recommandation.md), [l’audit transactionnel](audit-transactionnel.md), [le cycle des rendez-vous](cycle-rendez-vous.md), [les paiements et avoirs](paiements-avoirs.md) et [le calendrier et les notifications](calendrier-notifications.md). Le code de référence étudié est celui du worktree `reouverture-janvier-2027`. L’issue #203 regroupe les correctifs V1 ; sa clôture et leur déploiement restent à vérifier.

## Décision et périmètre

Conserver un **monolithe modulaire Astro** : un dépôt, un déploiement applicatif Netlify et une base PostgreSQL managée. La vitrine est prérendue ; les routes dynamiques Astro assurent les opérations métier. React est limité aux interfaces interactives de réservation et du poste de travail, ainsi qu’aux îlots ponctuellement nécessaires. Cette séparation logique n’impose ni microservices, ni nouveau framework serveur, ni file de messages externe. Les modules peuvent d’abord être des répertoires et fonctions internes : leurs contrats et responsabilités priment sur un déplacement massif des fichiers.

L’existant utilise déjà Astro, des îlots React, PostgreSQL, Better Auth et des intégrations externes ; les routes et fonctions de reprise sont en place mais leurs garanties diffèrent selon les parcours. La cible ci-dessous définit les garanties à obtenir, sans supposer qu’elles existent déjà.

## Frontières et responsabilités

| Partie proposée | Responsabilité | Frontière |
| --- | --- | --- |
| Vitrine et contenus | Pages, SEO, articles et informations pratiques prérendus | Contenu versionné dans le dépôt ; aucune donnée patient dans le HTML statique |
| Réservation | Présenter les disponibilités et recueillir la demande | L’interface transmet des intentions ; le serveur valide prix, durée, mode, disponibilité et règles |
| Poste de travail | Agenda et actions de la praticienne | Session contrôlée côté serveur à chaque route administrative ; aucune autorité accordée à l’interface |
| Rendez-vous et disponibilités | Cycle, créneaux, règles de report et d’annulation | Service métier unique appelé par les routes ; PostgreSQL arbitre les conflits concurrents |
| Paiements et avoirs | État du règlement, crédits FIFO et rapprochement | Opérations financières et identifiants fournisseurs côté serveur uniquement |
| Intégrations | Adaptateurs Calendar, Stripe et messagerie | Contrats explicites de résultat et d’erreur ; aucun appel fournisseur depuis les composants clients |
| Identité et accès | Session praticienne, liens patient limités et expirables | Better Auth monocompte et vérifications d’autorisation à chaque action sensible |

Les routes Astro restent des adaptateurs fins : validation des entrées, authentification ou vérification du lien, appel métier, traduction des erreurs en réponses HTTP. Les modules serveur et secrets ne sont jamais importés dans les îlots. Les URL client conservent la barre finale. Les données renvoyées aux interfaces sont minimales ; les journaux excluent contenu clinique, jetons et données personnelles inutiles.

## Données et invariants

### Répartition proposée pour la première version

| Information | Source qui fait foi | Lecture et mise à jour |
|---|---|---|
| Présentation, articles, services | Collections Astro et contenus versionnés | Publication au déploiement, URL existantes conservées |
| Cabinet, jours par mode, grille publique | Modules de données purs et validés, sans imports serveur | HTML au build et calcul serveur partagé. Conserver les montants historiques et distinguer euros et centimes aux frontières. |
| Ouverture des demandes | Paramètre du cabinet dans PostgreSQL | Modification authentifiée depuis le poste de travail. Lire à l’ouverture du formulaire et vérifier à nouveau côté serveur lors de la demande. |
| Disponibilité concrète | Plages, occupation et marge en base, complétées par Google Calendar | Actualisation au choix du créneau. Vérifier les conflits à l’écriture. Un agenda illisible appelle un message de reprise. |
| Tarif de la séance, règlement, utilisation d’avoirs | Rendez-vous et journal des usages dans PostgreSQL | Conserver la valeur acceptée même après une modification de grille. Rapprocher les références fournisseur. |

Conserver `BOOKING_OPEN` pendant la transition. Initialiser le nouveau paramètre à la valeur de l’environnement concerné, comparer les deux lectures, puis basculer le formulaire et le serveur ensemble. Une lecture impossible ne doit pas ouvrir les réservations par défaut. Prévoir un état « Disponibilités momentanément indisponibles » avec lien Contact et nouvelle tentative. La vitrine conserve des liens neutres vers la réservation et ne promet aucun créneau en HTML statique.

### Contrats métier

PostgreSQL est la référence pour rendez-vous, occupation, paiements enregistrés, avoirs, usages et suivi des effets à reprendre. Le calendrier externe apporte les indisponibilités et les invitations ; il ne remplace pas l’arbitrage transactionnel en base. Une indisponibilité ou réponse invalide de Calendar ne doit pas être interprétée comme un agenda libre. La fenêtre entre consultation et réservation face à une modification Google externe demeure une limite à expliciter dans le contrat métier.

Les articles restent dans les collections de contenu. Centraliser tarifs, durées, modalités et coordonnées dans des sources explicites adaptées à leur fréquence de modification ; le serveur calcule le prix applicable et en conserve un instantané sur le rendez-vous pour préserver l’historique. Une décision produit est nécessaire sur l’emplacement administrable des paramètres ; ne pas créer un CMS par défaut.

Préserver le cycle existant et ses règles : règlement sur place au cabinet, Stripe pour la vidéo, `payment_received` pour un paiement Stripe ou par avoir, report payé sans nouveau débit, annulation vidéo payée éligible donnant lieu à un avoir interne FIFO et non à un remboursement Stripe automatique. Stocker les montants en centimes et les dates en UTC ; appliquer les règles et affichages de planning dans le fuseau de Paris. Les anciennes et nouvelles plages d’un report proposé restent bloquées, marges comprises. Les contraintes et verrous SQL restent l’autorité finale contre les chevauchements ; les contrôles applicatifs améliorent les messages mais ne suffisent pas.

## Transactions, effets externes et reprise

Chaque commande métier vérifie son état attendu et réalise dans une transaction PostgreSQL les écritures indissociables, avec contraintes d’unicité et verrouillage adaptés. La création ou modification d’un rendez-vous et l’occupation associée sont atomiques. L’annulation et la création ou restitution d’avoir sont atomiques. La consommation FIFO possède une identité d’opération stable : une répétition identique restitue le résultat initial ; une répétition avec un montant différent échoue explicitement. Les événements Stripe sont authentifiés, dédupliqués et rapprochés de la référence et de l’état du rendez-vous ; un paiement tardif sur un rendez-vous annulé est signalé, sans confirmation ni réactivation automatique.

**Proposition de reprise minimale :** enregistrer dans la même transaction métier une intention durable par effet externe nécessaire, avec type, référence métier, clé stable, état, nombre de tentatives, prochaine échéance et erreur assainie. Un traitement planifié existant ou étendu réserve chaque intention de façon atomique, réalise l’appel hors transaction puis enregistre le résultat et l’identifiant externe. Les confirmations patient et praticienne ont des suivis distincts ; création, modification et suppression Calendar ainsi que les liens de paiement disposent chacun d’une reprise explicite. Les erreurs transitoires sont réessayées avec délai borné ; les erreurs permanentes et les cas ambigus apparaissent au poste de travail ou dans une alerte opérable.

Une transaction locale ne rend pas atomique un appel à Google, Stripe ou au fournisseur de messagerie. Utiliser les clés d’idempotence et identifiants stables effectivement pris en charge par chaque fournisseur, puis rechercher ou rapprocher l’effet avant de le recréer après une réponse perdue. Si l’unicité ne peut être démontrée, suspendre la relance et demander un rapprochement manuel. La durée de déduplication d’un fournisseur est limitée ; une acceptation d’envoi ne prouve pas la livraison. Ces garanties sont une cible à vérifier pour chaque adaptateur, pas une promesse de « exactement une fois ».

## Dépendances et exploitation

Conserver les services déjà adaptés aux besoins : Netlify pour le site et les fonctions planifiées, PostgreSQL/Supabase pour les données, Stripe pour la vidéo, Google Calendar/Meet et Resend en production. Maintenir les simulations et Mailpit en développement ; aucun secret dans le dépôt ou le navigateur. Éviter d’ajouter une infrastructure de queue, un CMS ou un service dédié sans besoin mesuré. Examiner les dépendances inutilisées ou redondantes au fil des changements, avec mesure du JavaScript livré et sans suppression spéculative.

Documenter configuration par environnement, propriétaire des intégrations, renouvellement des accès, migrations, sauvegardes et restauration vérifiée. Superviser échecs et ancienneté des intentions, paiements à rapprocher, erreurs d’authentification Calendar et tâches planifiées ; alerter sans exposer de données sensibles. Prévoir une procédure praticienne pour constater l’état d’un rendez-vous, corriger ou relancer un effet et tracer l’intervention. Définir conservation et accès aux données selon les obligations applicables avant mise en production.

## Migration et validation

1. **Stabiliser la V1.** Traiter les correctifs regroupés dans #203, notamment confirmation après paiement tardif et double consommation d’avoirs. Vérifier leur état réel et leur déploiement avant de les considérer acquis. Préserver les données existantes et les garanties SQL de concurrence.
2. **Isoler les contrats.** Extraire progressivement les règles des routes vers les modules métier, sans modifier les parcours publics. Inventorier états, appels externes, clés et tâches de reprise existantes ; ne pas dupliquer leurs responsabilités.
3. **Renforcer la persistance et la reprise.** Ajouter par migrations versionnées les contraintes et intentions nécessaires, avec compatibilité temporaire, reprise des données existantes contrôlée et traitement des doublons avant toute contrainte. Tester sur copie assainie et préparer sauvegarde, restauration et retour arrière applicatif ; une migration destructive exige un plan spécifique.
4. **Faire évoluer les interfaces par tranche.** Vitrine puis réservation et poste de travail, en conservant URLs, redirections, référencement et contrats API tant que leurs remplacements ne sont pas validés. Déployer progressivement et observer les effets avant retrait de l’ancien chemin.
5. **Valider avant bascule.** Tests unitaires des règles, intégration sur PostgreSQL réel pour transactions et concurrence, simulations fournisseurs et parcours de bout en bout accessibles. Couvrir doubles demandes et chevauchements, report contre annulation, paiement tardif ou répété, consommation FIFO répétée ou concurrente, défaillance après succès externe avant persistance, reprise Calendar et échec d’un seul destinataire. Vérifier les changements d’heure à Paris, la panne de disponibilité et les états ambigus. Exécuter les contrôles du dépôt séquentiellement et l’audit d’accessibilité avant toute PR visuelle ; comparer performances et SEO à la référence mesurée.

La mise en production suppose des critères d’acceptation métier validés par la praticienne, une répétition de restauration et une vérification contrôlée des intégrations réelles. Les audits précédents ont utilisé des données fictives et ne démontrent ni l’état de production ni la livraison des messages.
