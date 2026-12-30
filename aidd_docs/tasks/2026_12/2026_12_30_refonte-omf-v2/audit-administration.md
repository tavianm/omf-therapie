# Audit des interfaces d’administration

## Vérification connectée du 30 décembre 2026

Connexion réussie sur la préversion #201 dans une session Edge temporaire. Après authentification, seules les lectures sur le domaine de la préversion ont été autorisées. Le relevé se limite aux libellés de navigation, aux commandes visibles et aux dimensions. Aucune capture privée ni donnée patient conservée.

| Écran parcouru à 1440 px | Observation directe |
|---|---|
| Ancienne interface | Navigation entre Rendez-vous, Patients et Plages horaires. Commandes « Nouveau rendez-vous » et « Ajouter une plage » visibles. |
| Poste de travail | Synthèse avec demandes et séances à venir, puis navigation vers Rendez-vous, Patients et Disponibilités. Historique et recherche visibles dans Rendez-vous. |
| Patients du poste de travail | Libellé Exporter présent et deux boutons désactivés dans la vue. Une commande affichée ne suffit pas à démontrer sa disponibilité. |
| Disponibilités | Marge entre les séances visible. La rubrique Indisponibilités indique « Prochainement ». |

Aucun débordement horizontal global mesuré sur ces écrans à 1440 px, ni sur les deux vues de planning redimensionnées à 390 px. Ce contrôle ne valide pas les modales, l’ergonomie tactile ou les opérations métier. La session a été fermée avec le navigateur. Aucun rendez-vous n’a été créé, déplacé ou modifié.

## Analyse du code

La suite décrit les comportements prévus dans `.worktrees/reouverture-janvier-2027` au commit `44c804a`. Les actions métier restent à vérifier sur données fictives.

## Comparaison

| Besoin | `/mes-rdvs/` | `/poste-travail/` |
| --- | --- | --- |
| Accès et données | Session administrateur exigée ; chargement serveur des rendez-vous actifs. | Même garde et même chargement initial. Les deux pages affichent une liste vide si la requête échoue, avec erreur dans les journaux : une panne peut donc ressembler à une absence de rendez-vous. |
| Orientation | Trois onglets : rendez-vous, patients et plages horaires. | Synthèse, rendez-vous, patients et disponibilités ; navigation adaptée aux petits écrans. La synthèse ouvre les demandes ou un rendez-vous. |
| Rendez-vous | Recherche par nom, courriel ou téléphone, filtres par statut, prochains et passés, détail dépliable. Filtre conservé en session. | Recherche incluant le motif, demandes regroupées, filtres de statut, historique distinct et pagination ; fiche latérale ou modale. Actualisation périodique et indicateur de fraîcheur. |
| Traitement | Création ; confirmation, refus, report, annulation et annulation de report selon l’éligibilité ; notes, demande d’avis et régénération du calendrier selon le contexte. | Parcours équivalents dans la fiche et tiroir de création avec sélection du patient, créneaux suggérés et options. La disponibilité des actions dépend du statut et du mode. |
| Patients | Liste chargée depuis l’API, option incluant les archives, détail et demande d’avis. | Annuaire calculé depuis les rendez-vous chargés, recherche et filtre alphabétique, actifs/inactifs, historique et création préremplie ; demande d’avis si rendez-vous admissible. Les populations affichées méritent une comparaison : sources et critères diffèrent. |
| Planning | Liste des plages avec ajout, modification et suppression. État Google Calendar en haut de page. | Calendrier mensuel, ajout d’une période matin ou après-midi et suppression ; marge entre séances réglable ; état Google Calendar dans Disponibilités. La modification directe d’une plage existante présente dans l’ancienne interface n’apparaît pas dans la nouvelle : suppression puis ajout à examiner. |

## Écarts et limites à retenir

- La synthèse et l’actualisation périodique du poste de travail facilitent le suivi, mais les informations de patients restent dérivées des seuls rendez-vous actifs chargés. Vérifier les cas archivés et les données manquantes avant de considérer les annuaires interchangeables.
- Dans le poste de travail, la création d’une fiche patient indépendante, l’export et les notes cliniques patient sont présentés comme indisponibles ; le rappel SMS/courriel est également désactivé. Les notes internes d’un rendez-vous sont, elles, enregistrables depuis sa fiche.
- Le bloc d’indisponibilités et de blocages du poste de travail est signalé « prochainement » : il ne faut pas le considérer comme un outil de blocage opérationnel.
- L’ancienne gestion des plages emploie plusieurs appels sans barre finale, contrairement à la convention du projet ; le risque de redirection et le comportement effectif restent à vérifier, sans conclure à une panne sur la seule lecture.
- Les deux pages conservent une partie de la navigation en stockage de session ; le poste de travail actualise les rendez-vous sans recharger toute la page. Vérifier la lisibilité de l’état de chargement, des erreurs et des données anciennes.

## Scénarios fictifs à vérifier

1. **Demande à traiter.** Camille Exemple demande une séance vidéo. Retrouver la demande, ouvrir sa fiche puis vérifier les options de confirmation, refus et report sur chaque interface ; contrôler les messages et le statut après une action en environnement de démonstration.
2. **Séance vidéo déjà réglée.** Sam Exemple doit changer de date. Vérifier que le report proposé conserve le traitement prévu pour une séance réglée, sans supposer qu’un nouveau paiement ou un remboursement réel intervient.
3. **Patient ancien.** Alex Exemple possède uniquement des rendez-vous anciens ou archivés. Comparer sa présence, son historique et l’option d’inclusion dans les deux annuaires ; vérifier le préremplissage d’un nouveau rendez-vous dans le poste de travail.
4. **Planning.** Ajouter une matinée fictive, modifier ensuite le besoin en après-midi, puis comparer édition directe et suppression/recréation. Vérifier la marge entre séances et l’état Calendar dans le poste de travail.
5. **Service indisponible.** En environnement contrôlé, simuler un échec de chargement ou une perte de réseau et distinguer liste vide, erreur et données anciennes. Vérifier aussi la reprise de l’actualisation après retour sur la page.

## Sources principales

- `src/pages/mes-rdvs.astro`, `src/pages/poste-travail.astro`, `src/lib/admin-appointments.ts`.
- `src/components/admin/AppointmentsManager.tsx`, `AppointmentCard.tsx`, `PatientList.tsx`, `TimeSlotManager.tsx`.
- `src/components/admin/workbench/Workbench.tsx`, `SyntheseView.tsx`, `rdv/`, `patients/`, `disponibilites/` et `CreateAppointmentDrawer.tsx`.
