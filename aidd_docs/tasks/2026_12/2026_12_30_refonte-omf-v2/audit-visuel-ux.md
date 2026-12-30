# Phase 1 — Expérience actuelle d’OMF Thérapie

30 décembre 2026 · [Préversion #201](https://deploy-preview-201--omf-therapy.netlify.app/) · [Recommandation initiale](analyse-et-recommandation.md)

## Décisions proposées

1. **Conserver les repères visuels.** Le nom, la feuille, les titres en Cormorant Garamond, le vert sauge et le bouton de réservation sont immédiatement reconnaissables. Tester un accueil avec le portrait existant d’Oriane et une accroche à la première personne avant de remplacer la photographie actuelle.
2. **Rendre le contact et la lecture plus directs sur téléphone.** Ajouter Contact au menu et placer les filtres du blog dans un volet repliable. Mesurer si l’on trouve le téléphone et le premier article sans tâtonner.
3. **Conserver les quatre étapes de réservation.** Montrer plus tôt le délai de confirmation et les conditions du paiement vidéo dans la zone de choix. Expliquer au niveau de chaque champ ce qui empêche de poursuivre. Réexaminer la nécessité d’un motif détaillé dès la première demande.
4. **Garder les deux administrations pendant la transition.** Vérifier l’édition des plages et les archives des patients avant de retirer l’ancienne. La gestion des indisponibilités reste à concevoir.

## Observations sur la vitrine

| Écran | Preuve et incidence | Piste à éprouver |
|---|---|---|
| Accueil | À [1440 px](captures/accueil-1440.jpg), « Lez » occupe seul la seconde ligne du titre. À [768 px](captures/accueil-768.jpg), la commune tient sur une ligne. À [390 px](captures/accueil-390.jpg), le titre occupe quatre lignes et le bouton reste visible. | Séparer le nom de la ligne métier et localisation. Contrôler les retours à la ligne entre les trois formats. |
| Présentation | Le [portrait](captures/about-390.jpg) apparaît dans la section À propos. Le premier écran utilise une silhouette en contre-jour. | Comparer les deux versions en demandant à des lecteurs qui les recevra, où et pour quel accompagnement. |
| Navigation | Le [menu mobile ouvert](captures/menu-390.jpg) propose les tarifs et la réservation, sans entrée Contact. La [page Contact](captures/contact-390.jpg) affiche téléphone et courriel dès le premier écran. | Rendre la page directement accessible et distinguer l’action de copier de celle d’appeler. |
| Services | La [thérapie individuelle](captures/service-390.jpg) annonce la ville, les durées, le cabinet et la réservation au premier écran. Les [tarifs](captures/pricing-390.jpg) associent clairement prix et durée. | Conserver ces repères. Ajouter un accès au tarif depuis la description et indiquer la remise une seule fois si elle est commune. |
| Blog | Les [catégories](captures/blog-390.jpg) précèdent la liste. Le premier lien d’article dans le contenu a été mesuré à 1 594 px du haut pour une fenêtre de 844 px de haut. | Viser un premier article identifiable sans défilement. Conserver la recherche et le nombre d’articles par catégorie. [Article ouvert](captures/article-390.jpg). |

## Réservation et changement de planning

Le relevé initial correspondait au déploiement Netlify `6b270c1e9c919f08b6ac20c2`. Le nouveau HTML de réservation porte l’identifiant `6b3272cc66243aa477a6efa3`. La comparaison de ces deux versions explique l’ancien libellé mardi et mercredi. Aucun décalage entre le HTML actuel et le formulaire chargé n’a été constaté.

**Référence retenue** — cabinet mercredi et jeudi, vidéo lundi, mardi et vendredi. Le [choix du mode](captures/rdv-390.jpg) et le rappel de bas de page concordent. Pour une séance individuelle en présentiel de 60 minutes, l’étape [Date et heure](captures/date-390.jpg) a affiché un état de chargement, puis la [liste des créneaux](captures/creneaux-390.jpg) a proposé les mercredi 20, jeudi 21, mercredi 27 et jeudi 28 janvier 2027 en tête. Réponse HTTP 200. Aucun créneau réservé. La disponibilité vidéo n’a pas été testée.

Le prépaiement Stripe figure déjà dans le rappel sous le formulaire. À 390 px, il est en dehors du premier écran de choix. Le rapprocher du bouton de téléconsultation éviterait d’avoir à chercher cette information.

## Méthode et limites

25 captures publiques dans Chrome sans interface graphique. Les cinq pages principales et deux sections ont été capturées en 390 × 844, 768 × 1024 et 1440 × 900. Le menu, un article et deux états du choix de date complètent le relevé mobile. Les dimensions simulent des écrans et ne remplacent pas des essais sur appareils physiques. [Relevé des largeurs et libellés](captures/mesures.json).

La bande grise visible en bas de plusieurs captures correspond au cadre externe de la préversion Netlify. Ne pas l’attribuer au site en production. Une largeur de 772 px a été relevée sur l’accueil à 768 px au premier passage. Aucun élément débordant n’a été isolé au second passage. À reproduire avant de qualifier ce point de défaut.

L’administration a été parcourue en lecture seule dans Edge. Les contrôles se limitent aux vues et commandes, sans scénario d’écriture. Les conséquences sur les patients et le temps gagné par Oriane restent des hypothèses jusqu’à des essais accompagnés.

## Dossiers complémentaires

- [Parcours patient et validation des formulaires](audit-parcours-patient.md)
- [Administration connectée et comparaison fonctionnelle](audit-administration.md)
- [Inventaire des fonctionnalités et intégrations](inventaire-fonctionnel.md)

Avant le retrait d’une interface, rejouer sur une base fictive la modification d’une plage, la consultation d’un patient archivé et le traitement d’une demande. La mesure Lighthouse, l’audit d’accessibilité approfondi et les tests transactionnels relèvent des phases suivantes.
