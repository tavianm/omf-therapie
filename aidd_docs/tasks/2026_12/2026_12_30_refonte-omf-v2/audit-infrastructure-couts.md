# Infrastructure et coût de maintenance de la V2

**Décision proposée** — garder le déploiement Netlify et PostgreSQL managé pendant la migration. Les priorités mesurées concernent le navigateur, les reprises après erreur et les informations dupliquées. Elles peuvent être traitées sur l’infrastructure existante. Aucun gain mensuel d’hébergement n’est établi à ce stade.

## Référence de fonctionnement

Le [guide du projet](../../../../docs/INFRA.md) décrit des environnements Supabase séparés. Conserver la séparation des données et des intégrations. Sur les préversions, isoler les destinataires, le calendrier, le paiement et les clés. Les pages éditoriales ne doivent effectuer aucune lecture de la base pour servir leur HTML. Vérifier séparément les requêtes des scripts chargés après affichage.

Le code de la révision `44c804a` déclare quatre fonctions planifiées dans `netlify/functions/`. Projection pour un environnement actif pendant 30 jours, en UTC, sans reprise supplémentaire.

| Fonction | Fréquence déclarée | Déclenchements théoriques |
|---|---|---:|
| `calendar-keepwarm` | Toutes les 10 minutes | 4 320 |
| `reconcile-confirmations` | Chaque heure à la minute 05 | 720 |
| `reconcile-invitations` | Chaque heure à la minute 20 | 720 |
| `send-reminders` | Tous les jours à 18 h UTC | 30 |
| **Total** | | **5 790** |

Ces valeurs décrivent la planification, sans preuve du nombre d’exécutions réussies, de requêtes Google ou d’unités facturées. Le préchauffage concentre près des trois quarts des déclenchements. Comparer sa durée, la fréquence des lectures réellement évitées et le délai d’affichage des créneaux avant de le modifier. Maintenir les reprises des confirmations et invitations tant que leurs garanties n’ont pas été remplacées et testées.

## Comparer sur douze mois

Utiliser la même période et le même volume pour chaque option. Recueillir uniquement des agrégats, sans coordonnées, motifs ou liens de rendez-vous.

| Donnée à relever | Source et unité | Décision associée |
|---|---|---|
| Hébergement | Factures Netlify, trafic, builds, durée et volume des fonctions | Mesurer l’effet des changements d’assets et de fréquence des tâches |
| Données | Coût séparé test et production, taille, sauvegardes, temps de restauration testé | Comparer des options offrant une capacité de restauration équivalente |
| Email, suivi et erreurs | Abonnements, volume, dépassements, taux de reprise | Supprimer les doublons après validation du circuit conservé |
| Paiement | Sommes facturées sur le même volume de règlements vidéo | Séparer les commissions variables des coûts fixes du site |
| Travail humain | Heures par mois de publication, support, mise à jour et incidents | Valoriser les opérations évitées et l’autonomie d’Oriane |
| Migration | Jours de réalisation, recette, bascule et retour arrière | Comparer la première année puis le fonctionnement récurrent |

**Calcul** — coût annuel récurrent = douze fois les frais fixes mensuels, plus les consommations annuelles, les commissions et les heures annuelles valorisées. Pour la première année, ajouter le coût ponctuel de réalisation. Si l’économie mensuelle nette est positive, le délai de retour en mois vaut le coût de migration divisé par cette économie.

Exemple purement illustratif à 50 €/h, sans supposer le tarif du projet. Une solution qui économise 15 €/mois d’abonnement et ajoute 30 minutes d’exploitation par mois coûte 120 € de plus par an, avant migration. Pour le même gain d’abonnement, le seuil est de 18 minutes par mois.

## Arbitrages à vérifier après le pilote

- Remplacer le favicon par une version vectorielle de moins de 10 Ko pourrait éviter environ 687 Mo pour 1 000 téléchargements à froid. Il faut mesurer les vrais transferts hors cache et le palier de facturation avant de convertir ces octets en euros.
- Différer la carte pourrait éviter environ 454 Mo de scripts pour 1 000 visites sans activation. Le trafic de Google Maps n’est pas assimilable à du trafic Netlify économisé.
- Mesurer la durée d’un changement de tarif, d’une fermeture et d’une publication avant et après le pilote. Relever les fichiers modifiés, les déploiements et les interventions techniques nécessaires.
- Réexaminer une migration d’hébergeur seulement sur coût net favorable, continuité de service, restauration vérifiée et contraintes de traitement des données validées. Prévoir un essai de restauration isolé avant toute migration de stockage.

Les factures, la configuration effective des fournisseurs, la durée de conservation des sauvegardes et les statistiques de production ne faisaient pas partie des relevés accessibles. Les [mesures de phase 2](audit-performances.md) proviennent de la préversion.
