# Audit d’accessibilité — phase 2

Le 30 décembre 2026, Chrome 148 a servi aux essais clavier sur la préversion #201, déploiement `6b3272cc66243aa477a6efa3`. La revue du code porte sur `.worktrees/reouverture-janvier-2027`. Les contrôles ciblés ne constituent pas une certification WCAG ou RGAA.

## Résultats mesurés

| Page | Lighthouse mobile et ordinateur, premier passage | Observation |
|---|---:|---|
| Accueil | 100 | Menu ouvert au clavier, Échap sans effet depuis le premier élément |
| Thérapie individuelle | 97 | Deux liens du fil d’Ariane de 14 px avec un contraste de 3,86 pour 1 |
| Réservation | 100 | Prise de focus initiale et navigation des choix à corriger |
| Blog | 97 | Dates et temps de lecture de 14 px avec un contraste de 4,17 pour 1. Dix occurrences détectées sur mobile et quatre sur ordinateur |
| Contact | 100 | Lien d’évitement au premier arrêt clavier |

Le texte `#658465` sur fond `#F4F7F4` ou blanc reste sous la cible de 4,5 pour 1. Essayer `#4E674E` sur ces deux fonds donne respectivement 5,77 et 6,22 pour 1. Contrôler aussi les états survolés et focalisés.

**Essais reproductibles à 390 × 844.** Ouvrir le menu avec Entrée, appuyer sur Tab puis Échap. Le menu reste ouvert et le focus reste sur le premier élément. Sur la réservation, le conteneur reçoit le focus au chargement avec un défilement vertical de 196 px dans le test. Tab puis Espace sélectionnent Individuelle. Flèche droite laisse le focus et la sélection sur Individuelle. Tab déplace le focus sur Couple sans changer le choix. Ces comportements existent malgré les scores de 100.

À 320 px, aucune des cinq pages initiales ne dépasse la largeur de la fenêtre dans le contrôle effectué. [Relevé des tabulations, couleurs et largeurs](controles-navigateur.json) et [résultats Lighthouse](mesures-lighthouse.json).

## Priorités

1. **Choix de réservation : modèle radio incomplet.** Les types et modes, puis les créneaux, sont des boutons `role="radio"` dans des groupes (`src/components/booking/BookingWizard.tsx:246`, `:276`, `:487`). Aucun traitement des flèches ni gestion de tabulation des radios n’apparaît dans ce composant : chaque bouton reste naturellement tabulable. Cela risque de multiplier les arrêts et de ne pas respecter les attentes liées au rôle annoncé. Préférer des `<input type="radio">` natifs avec leurs libellés, en conservant la présentation visuelle. Vérifier Tab, Maj+Tab, flèches et Espace, sélection unique et annonce du nom, de l’état et du groupe avec lecteur d’écran.

2. **Erreurs de réservation difficiles à identifier.** Les coordonnées possèdent des libellés et attributs `required` (`BookingWizard.tsx:581`, `:598`, `:615`, `:634`, `:650`, `:668`), mais l’action pour continuer reste désactivée si l’étape est invalide (`:704-707`) et le composant n’affiche pas d’erreur individuelle associée. Le format téléphonique et le minimum de caractères sont affichés, sans association `aria-describedby` aux champs (`:628`, `:681-684`). Une personne peut ne pas comprendre le blocage ou manquer les indications. Permettre une validation explicite, afficher des erreurs précises en texte, associer aides et erreurs aux champs et signaler leur invalidité ; placer le focus sur un résumé ou le premier champ invalide. Vérifier champs vides, formats incorrects, correction et annonce au lecteur d’écran.

3. **Menu mobile : rôle et clavier à aligner.** Le bouton annonce son état et sa cible (`src/components/navigation/MobileNav.tsx:34-39`), mais le panneau et ses liens utilisent `menu` et `menuitem` (`:48-53`, `:60-71`, `:78-87`) sans gestion des flèches, d’Échap ou du focus visible dans ce composant. Ces rôles évoquent un menu applicatif dont le comportement clavier attendu diffère d’une navigation ordinaire. Utiliser une navigation et des liens ordinaires sans ces rôles, ou implémenter intégralement le modèle clavier ; fermer avec Échap et rendre le focus au bouton lorsque pertinent. Vérifier ouverture, fermeture, ordre de Tab et Maj+Tab, Échap et état annoncé. La capture `captures/menu-390.jpg` confirme uniquement la présentation ouverte et non son comportement.

4. **Focus et annonce des étapes.** Contrairement à une absence de gestion du focus, le code déplace effectivement le focus vers le conteneur du formulaire à chaque changement d’étape **et au montage initial** (`BookingWizard.tsx:929-940`). Ce conteneur est focalisable sans nom accessible explicite et sa bordure de focus est supprimée (`:940`) ; son annonce et l’effet du déplacement initial sont incertains. Éviter la prise de focus au chargement initial, focaliser le titre de la nouvelle étape ou un conteneur nommé, et conserver un indicateur visible ; respecter les préférences de réduction des animations pour le défilement fluide (`:932`). Vérifier transitions avant/arrière, confirmation et chargement direct, au clavier et avec lecteur d’écran.

## Autres vérifications et points solides

- **Accès au contenu.** Le premier Tab atteint « Aller au contenu principal » sur l’accueil, le service, le blog et le contact. Sur la réservation le premier arrêt est un choix de thérapie après la prise de focus automatique. Vérifier la destination effective des liens d’évitement.
- **Annonces et états :** l’indicateur de réservation identifie l’étape courante (`BookingWizard.tsx:157-164`), le chargement utilise `aria-live` et `aria-busy` (`:444`), les erreurs de disponibilité et d’envoi utilisent `role="alert"` (`:460`, `:828`). Vérifier que les annonces se produisent effectivement sans répétitions ni interruption inutile et que les états vides donnent une action accessible.
- **Formulaire de contact :** les champs sont associés à leurs libellés et le résultat est annoncé (`src/components/contact/ContactForm.tsx:14-21`, `:91-107`). Vérifier l’annonce des erreurs natives, le focus après soumission et le fonctionnement avec saisie invalide. Les coordonnées sont présentées comme actions de copie (`src/components/contact/ContactInfo.tsx:28-52`) : contrôler l’annonce du résultat, notamment en cas d’échec ; proposer des liens téléphoniques et courriel directement activables si adaptés.
- **Structure et langue :** la langue française est déclarée (`src/layouts/Layout.astro:29`) et la navigation principale est nommée (`src/components/islands/Navbar.tsx:130-131`). Vérifier sur chaque page l’unicité du repère principal, la hiérarchie des titres, les alternatives d’images et les noms accessibles des commandes.
- **Lisibilité et adaptation :** mesurer les contrastes réels texte/fond, indicateurs de focus et états désactivés ; vérifier zoom à 200 % et 400 %, réorganisation à 320 px, cibles tactiles, orientation et préférences de mouvement réduit. Les seules captures ne suffisent pas à établir ces résultats.

## Validation à compléter

Compléter les contrôles sur les états ouverts et les erreurs avec données fictives. Rejouer les parcours avec lecteur d’écran sur ordinateur et mobile, zoom et clavier seul. Consigner l’annonce des champs et transitions, puis répéter après correction.
