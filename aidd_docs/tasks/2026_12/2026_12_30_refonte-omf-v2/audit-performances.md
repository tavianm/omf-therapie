# Phase 2 — Performances et priorités de refonte

30 décembre 2026 · [Préversion #201](https://deploy-preview-201--omf-therapy.netlify.app/) · Déploiement `6b3272cc66243aa477a6efa3`

**Commencer par l’icône du site, le chargement de la carte et l’accueil mobile.** La page de réservation obtient déjà 95/100 sur mobile pour son premier écran. Ces résultats orientent vers une optimisation ciblée avant une réécriture du parcours.

## Résultats Lighthouse

22 navigations avec Lighthouse 12.8.2, Chrome 148 sans interface sous Linux WSL. Profils mobile et ordinateur par défaut de Lighthouse, ralentissement simulé, réinitialisation du stockage par défaut, passages successifs dans un même processus Chrome. Médianes par indicateur pour les trois premières pages, valeurs ponctuelles pour les deux dernières. Les intervalles entre parenthèses sont les scores extrêmes. Ko décimaux, transferts arrondis.

| Page | Essais par profil | Performance mobile | LCP mobile | TBT mobile | CLS mobile | Performance ordinateur | LCP ordinateur |
|---|---:|---:|---:|---:|---:|---:|---:|
| Accueil | 3 | 91 (59–92) | 3,09 s | 157 ms | 0,001 | 96 (91–97) | 1,35 s |
| Thérapie individuelle | 3 | 97 (91–98) | 1,72 s | 167 ms | 0,014 | 99 | 0,75 s |
| Rendez-vous | 3 | 95 (95–96) | 1,57 s | 199 ms | 0,002 | 99 | 0,75 s |
| Blog | 1 | 86 | 2,77 s | 274 ms | 0 | 98 | 1,03 s |
| Contact | 1 | 92 | 2,63 s | 76 ms | 0 | 99 | 0,75 s |

Le LCP mesure le délai d’affichage du plus grand élément visible, le TBT la durée cumulée des blocages du fil principal et le CLS les décalages de mise en page. Les cinq pages respectent la cible de stabilité de 0,1. L’accueil, le blog et le contact dépassent les cibles de 2 s de LCP et de 95 points sur mobile. Pour les deux derniers, répéter les mesures avant de quantifier un gain.

**Accueil mobile.** Le premier LCP atteint 8,77 s, puis 3,07 et 3,09 s. L’image AVIF du bandeau est l’élément LCP identifié au premier passage. Elle transfère seulement 48 Ko. Examiner la chronologie de découverte, le démarrage du téléchargement et le délai de rendu avant de la recompresser. La variabilité du premier passage ne permet pas d’attribuer sa lenteur à une cause unique.

## Poids du premier passage mobile

| Page | Total Lighthouse | Scripts Lighthouse | Scripts du domaine du site¹ | JS inutilisé estimé² |
|---|---:|---:|---:|---:|
| Accueil | 1 247 Ko | 345 Ko | 134 Ko | 135 Ko |
| Thérapie individuelle | 1 095 Ko | 287 Ko | 75 Ko | 110 Ko |
| Rendez-vous | 1 096 Ko | 292 Ko | 80 Ko | 104 Ko |
| Blog | 1 156 Ko | 328 Ko | 115 Ko | 131 Ko |
| Contact | 1 606 Ko | 751 Ko | 85 Ko | 110 Ko |

¹ Relevé Playwright distinct à 390 px, corps de réponses des scripts terminés avant la fin de l’observation, hors en-têtes. Les scripts servis par le domaine peuvent inclure des outils injectés par Netlify. Les deux colonnes de scripts ne s’additionnent pas.

² Estimation Lighthouse en octets pour le chargement observé, tous domaines inclus. Du code peut être nécessaire après interaction. Dans le JSON, utiliser `savings` pour les octets et non `metrics.unused-javascript`, exprimé en millisecondes.

## Expériences à mener dans l’ordre

1. **Réduire le favicon.** Sur les dix premiers passages par page et profil, `/assets/favicon.svg` transfère 696 à 698 Ko. Le fichier local de 927 411 octets contient un PNG encodé en base64. Il représente environ 56 % des octets de l’accueil mobile au premier passage. Recréer la feuille en SVG vectoriel, viser moins de 10 Ko et comparer à 16, 32 et 48 px. Mesurer séparément la baisse du poids et l’évolution du LCP. Le cache peut éviter ce transfert lors des visites suivantes.
2. **Différer la carte Contact.** Google Maps représente environ 454 Ko de scripts dans le contrôle indépendant. Conserver adresse et lien d’itinéraire visibles, charger la carte sur demande, puis mesurer l’état initial et le coût après activation.
3. **Séparer JavaScript du site et outils tiers.** Le script Google Tag Manager transfère environ 203 Ko par page, CookieYes environ 9 Ko. Établir deux budgets distincts et décider quelles mesures d’audience sont utiles avant de modifier leur chargement. La cible initiale de 30 Ko tous scripts confondus est incompatible avec ces seuls transferts. La présence d’un script ne suffit pas à établir les données collectées.
4. **Prototyper l’accueil en Astro statique.** Les fichiers client React et `useMotionVariants` observés sur l’accueil représentent environ 41 et 35 Ko. Comparer à contenu, images et outils tiers identiques. Préserver la navigation mobile et tester la réduction de mouvement. Sur le blog, mesurer l’effet d’un index de recherche léger avant une réécriture.
5. **Comparer les versions.** Rejouer au moins trois passages par profil sur chaque page modifiée, conserver dispersion et médianes et vérifier que le poids baisse sans dégrader le parcours. Mesurer l’INP séparément avec des interactions réelles. Cette campagne ne couvre ni les étapes après saisie ni l’administration.

## Interprétation et preuves

L’environnement de préversion ajoute une barre Netlify dont le cadre a été bloqué par la politique de sécurité du site. Les scores de bonnes pratiques vont de 74 à 93 au premier passage. Distinguer ces erreurs de préversion des signalements de cookies tiers, notamment le badge Psychologue.net sur Contact. Ne pas assouplir la politique de production pour corriger la barre de préversion.

Les contrôles Playwright ont été lancés pendant une partie de la campagne. Les passages Lighthouse sont séquentiels, mais la machine et la connexion ne sont pas isolées. Les résultats décrivent des essais de laboratoire sur la préversion, sans mesure du trafic réel ni extrapolation de facture.

- [Mesures des 22 navigations](mesures-lighthouse.json) et [contrôles navigateur](controles-navigateur.json)
- [Accessibilité](audit-accessibilite.md) · [SEO et contenu](audit-seo-contenu.md) · [Architecture et dépendances](audit-architecture.md)
