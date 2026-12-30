# Système visuel OMF Thérapie — proposition de conception

[Registre des décisions et des arbitrages V2](README.md)

30 décembre 2026 · Phase 4 · Document de conception, à valider avec Oriane avant réalisation. Références : [audit visuel](audit-visuel-ux.md), [accessibilité](audit-accessibilite.md), [administration](audit-administration.md), [recommandation](analyse-et-recommandation.md), captures [accueil mobile](captures/accueil-390.jpg) et [réservation ordinateur](captures/rdv-1440.jpg). Les observations administratives sont limitées à une lecture sans opérations sur données réelles.

## Intention

Une présence personnelle, calme et lisible : conserver la feuille, le nom Oriane Montabonnet, les titres Cormorant Garamond, Inter et les verts sauge. La voix reste à la première personne, accueillante et précise, sans promesse thérapeutique excessive. Tester un portrait existant d’Oriane sur l’accueil face à la photographie actuelle avant de choisir ; obtenir son accord sur les images et les textes. Le lieu, les modalités, les tarifs et les qualifications restent faciles à trouver. Ne pas couvrir le portrait de texte : préférer un panneau uni adjacent, lisible indépendamment de l’image.

## Fondations

Ces valeurs sont des propositions concrètes, utilisables comme couleurs nommées dans le thème Tailwind. Privilégier les classes utilitaires ; aucun CSS de composant ni style en ligne sauf valeur dynamique. Vérifier les couleurs réellement rendues, y compris les superpositions et états interactifs.

| Jeton proposé | Valeur | Usage |
| --- | --- | --- |
| fond | `#FAF9F6` | Fond général ivoire |
| surface | `#FFFFFF` | Cartes, champs et panneaux |
| surface-douce | `#E6EDE6` | Sections secondaires, fond de statut |
| texte | `#26322C` | Texte courant |
| titre-action | `#364436` | Titres, bouton principal, anneau de focus |
| texte-secondaire | `#4E674E` | Métadonnées et liens secondaires |
| decor | `#658465` | Feuille et éléments non textuels décoratifs |
| succes | `#1F5C47` | Texte de confirmation sur surface douce |
| erreur | `#9B2C2C` | Texte d’erreur sur blanc |

Contrastes calculés selon la luminance relative WCAG, arrondis à deux décimales : texte/fond **12,66:1** ; titre-action/blanc **10,31:1** ; texte-secondaire/fond **5,91:1** ; texte-secondaire/surface-douce **5,22:1** ; blanc/titre-action **10,31:1** ; erreur/blanc **7,53:1** ; succès/surface-douce **6,57:1**. Ces couples dépassent 4,5:1 pour le texte normal ; les autres combinaisons ne sont pas validées. `#658465` reste décoratif : l’audit relève 3,86:1 sur fond clair. Pour la bordure d’un champ et les indicateurs nécessaires à sa compréhension, viser au moins 3:1 avec les couleurs adjacentes ; utiliser au besoin `#4E674E`, et mesurer l’état final.

- **Typographie :** Inter 16 px minimum pour les champs et le texte courant, interligne 1,5 à 1,65 ; aide et métadonnées 14 px minimum avec contraste conforme. Cormorant Garamond pour les titres éditoriaux : H1 environ 36/40 px mobile et 56/60 px grand écran, H2 30/36 et 40/48. Police de repli `serif` ou `sans-serif`. Garder les libellés opérationnels en Inter ; limiter la largeur des paragraphes à environ 65–75 caractères.
- **Espacement :** échelle Tailwind de 4, 8, 12, 16, 24, 32, 48, 64 et 96 px ; 16 px entre éléments d’un groupe, 24–32 px entre groupes. Rayon 8 px pour champs et boutons, 12–16 px pour cartes ; ombre légère facultative, bordure visible sur fond clair.
- **Grille :** à 320–767 px, une colonne et marges 16–24 px ; à partir de 768 px, deux colonnes lorsque le contenu tient ; à partir de 1024 px, conteneur centré de 1200 px maximum, marges au moins 32 px. Texte libre de revenir à la ligne, sans largeur fixe provoquant de défilement horizontal. Vérifier 320, 390, 768 et 1440 px, zoom 200 % et réorganisation à 400 %.
- **Mouvement et images :** transitions courtes et non essentielles, supprimées si mouvement réduit ; aucune animation requise pour comprendre une action. Images responsives dimensionnées, alternatives informatives pour un portrait pertinent et alternatives vides pour les ornements. Ne pas supposer que le contraste sur une photographie est constant.

## Composants communs

| Composant | Construction et comportement | États à dessiner et vérifier |
| --- | --- | --- |
| Navigation | Logo lié à l’accueil ; liens Services, À propos, Tarifs, Blog, Contact et action « Prendre rendez-vous ». Sur mobile, bouton de menu nommé avec `aria-expanded` et panneau de navigation ordinaire. | Fermé, ouvert, lien courant, survol, focus ; Échap ferme et rend le focus au bouton. Tab et Maj+Tab suivent l’ordre visuel. |
| Boutons et liens | Action principale vert profond sur blanc ; secondaire en contour ou lien souligné. Libellé verbal explicite ; cibles tactiles au moins 44 × 44 px. Une seule action principale par zone. | Repos, survol différencié sans dépendre de la couleur, focus visible, pressé, chargement, indisponible avec explication. Ne pas masquer les erreurs derrière un bouton désactivé. |
| Focus | Anneau plein de 2 px minimum, séparé de 2 px ; couleur contrastant d’au moins 3:1 avec les surfaces voisines. Prévoir un double anneau clair/foncé si nécessaire. | Visible au clavier, y compris sur photo, dans les panneaux et sur les commandes de fermeture ; jamais supprimé sans remplacement. |
| Cartes | Surface blanche, titre, description courte et lien identifiable ; une action principale par carte. Les cartes de choix contiennent un contrôle radio natif et son libellé complet. | Repos, sélection visible par coche et bordure, focus, erreur de groupe, indisponible expliqué. |
| Champs | Libellé permanent au-dessus ; indication obligatoire et aide associées. Zones adaptées aux données, `autocomplete` et type appropriés. | Vide, rempli, focus, invalide avec message précis et `aria-invalid`, correction, envoi et succès. Associer aide et erreur avec `aria-describedby`. |
| Messages | Information, succès, alerte et erreur combinent titre, texte et symbole ; aucune signification par couleur seule. | Chargement annoncé poliment ; erreur importante annoncée sans répétition ; état vide distinct d’un échec avec action de reprise. |
| Fenêtre ou panneau | Titre, contenu et fermeture explicite ; confirmation décrit conséquence et action. | Ouverture avec focus pertinent, Tab contenu si modal, Échap ferme si approprié, retour du focus au déclencheur ; état de traitement et échec conservant les saisies. |
| Accordéon et FAQ | `details`/`summary` natifs, titre clair et chevron décoratif ; contenu lisible sans animation. | Ouvert, fermé, focus et interaction clavier ; pas d’ouverture au simple survol. |

## Vitrine et parcours patient

**Accueil mobile, ordre proposé**

```text
[feuille  Oriane Montabonnet]             [Menu]
Oriane Montabonnet
Thérapeute à Castelnau-le-Lez
Je vous accompagne …
[Prendre rendez-vous]  [Découvrir mon approche]
[Portrait d’Oriane, légende si utile]
Accompagnements · Première séance · Tarifs
Cabinet et vidéo · Questions · Articles · Contact
```

Sur ordinateur, texte et portrait côte à côte ; nom et métier/localisation sur deux blocs distincts pour éviter le retour isolé observé à 1440 px. Sur mobile, empiler sans imposer de hauteur fixe ; conserver le bouton visible dès que la hauteur le permet. Sur les services, afficher durée, prix, lieu et lien vers les tarifs à proximité de l’action. Sur le blog mobile, placer recherche et filtres dans un volet repliable avec nombre de résultats et montrer un premier article rapidement ; conserver les catégories et leur nombre. Contact : liens `tel:` et `mailto:` clairement nommés ; copie distincte avec retour annoncé.

**Réservation : quatre étapes conservées.** Indicateur textuel « Étape 1 sur 4 » et étape courante annoncée ; type et mode, date et heure, coordonnées, récapitulatif. Près du choix de mode, afficher le délai de confirmation et les conditions pertinentes : règlement sur place au cabinet, prépaiement pour la vidéo selon le parcours en vigueur. Jours et tarifs proviennent des données de référence, pas de valeurs figées dans les composants. Les choix sont des radios natives groupées par `fieldset` et `legend`, avec un seul arrêt Tab par groupe et navigation par flèches. Créneaux chargés : annoncer le chargement, l’absence de créneau et l’échec avec possibilité de réessayer ; ne pas présenter une erreur comme une liste vide.

```text
Étape 2 sur 4 — Date et heure
[Retour]  Choisissez une date
[dates disponibles]  [créneaux radio]
Aucun créneau ? [Essayer une autre date]
[Continuer]
```

À la validation, autoriser une tentative explicite ; afficher un résumé lié aux champs invalides et déplacer le focus vers ce résumé ou le premier champ concerné. Au changement d’étape, focaliser le titre nommé ; ne pas voler le focus au chargement initial. Conserver les données lors des retours et des erreurs. Le récapitulatif présente choix, prix et conditions avant confirmation, puis une confirmation claire ou une erreur récupérable ; aucun libellé ne doit laisser croire qu’une demande est déjà confirmée.

## Poste de travail d’Oriane

Reprendre les mêmes couleurs et contrôles, avec une densité adaptée au travail quotidien : Inter pour les données et titres fonctionnels, fond clair, colonnes lisibles et actions explicites. Sur ordinateur, navigation latérale et zone principale ; sur mobile, navigation compacte et fiches empilées, sans tableau imposant un défilement horizontal. La synthèse montre demandes à traiter, séances à venir et éventuelles anomalies ; date de dernière actualisation visible.

```text
[Navigation]  Aujourd’hui                    [Actualiser]
              Demandes à traiter (2)
              [Nom fictif · date · mode · statut] [Ouvrir]
              Séances à venir
              [Date · heure · mode · statut]      [Ouvrir]
              Synchronisation : à vérifier [Voir le détail]
```

Les statuts sont libellés en toutes lettres, avec symbole et couleur ; distinguer demande, confirmation, règlement, annulation et synchronisation. Une fiche affiche les données nécessaires et les actions autorisées par le serveur selon le contexte. Avant une opération engageante, montrer les conséquences exactes, notamment pour le report d’une séance réglée ou un avoir ; ne pas suggérer un remboursement bancaire lorsque l’opération crée un avoir interne. Après action, afficher le résultat confirmé par le serveur. Pour une panne, distinguer données anciennes, chargement et liste réellement vide ; proposer une reprise sans promettre qu’une opération a réussi. Les indisponibilités et fonctions désactivées restent explicitement indisponibles jusqu’à leur réalisation. La comparaison des patients archivés et de l’édition des plages reste nécessaire avant retrait de l’ancienne interface.

## Critères d’acceptation

1. Oriane valide le portrait, la voix et les parcours prioritaires ; les contenus et URL existants sont inventoriés avant déplacement.
2. À 320, 390, 768 et 1440 px, les titres restent lisibles, aucune information ni commande ne déborde ; à 200 % et 400 %, le contenu se réorganise sans perte.
3. Tous les couples texte/fond et états interactifs sont mesurés ; texte normal ≥ 4,5:1 et éléments visuels nécessaires ≥ 3:1. Les couleurs ne portent jamais seules l’information.
4. Clavier seul : lien d’évitement, menu, radios, champs, calendrier, panneaux et actions utilisables avec focus visible ; retour de focus et annonces vérifiés au lecteur d’écran sur ordinateur et mobile.
5. Réservation : tester sélection, retour, erreurs, chargement, indisponibilité, récapitulatif et confirmation avec données fictives ; prix et modalités correspondent aux règles serveur.
6. Administration : rejouer sur données fictives demande, report payé, patient archivé, plage et panne ; distinguer visuellement erreur, vide et données anciennes avant toute suppression d’interface.
7. Avant toute PR visuelle, exécuter `npm run audit:a11y` sur serveur démarré, puis compléter par les contrôles manuels : un score automatisé ne constitue pas une certification.
