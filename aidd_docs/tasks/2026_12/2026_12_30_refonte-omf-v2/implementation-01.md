# OMF V2 — Phase 1, données publiques et référence éditoriale

[Registre des décisions et des arbitrages V2](README.md)

Le lot 3 commence sur [38e3af1](https://github.com/tavianm/omf-therapie/commit/38e3af1e73f8fdd6430c64299d13bae1441f9811), après les correctifs V1 des PR #204 à #206. La branche de travail est `codex/v2-reference-cabinet`. La conversion visuelle de l’accueil relève du lot 4.

Pour actualiser les informations du cabinet, suivre la [décision du 2 janvier 2027](README.md#2-janvier-2027--base-de-travail-de-la-v2) sur la branche de référence.

Pour reproduire le développement du lot, suivre [le guide local](../../../../docs/LOCAL_DEV.md). Voir [les vérifications de consolidation](../../2027_01/2027_01_02_consolidation-documentaire/README.md) pour le test sur base vierge et les limites de validation.

## Informations à maintenir

- `src/config/cabinet.ts` définit le Cabinet EnCorps, Castel Med Park, 1 allée des Meulières, 34170 Castelnau-le-Lez. Présentiel les mercredis et jeudis sur rendez-vous. Les textes locaux et les noms de villes cités dans les articles restent éditoriaux.
- `src/config/global.config.ts` conserve le contact (06 50 33 18 53, contact@omf-therapie.fr) et les plages de consultation, de 8 h à 12 h et de 14 h à 19 h.
- `src/config/pricing.ts` porte la grille commune. Le point d’entrée serveur `src/lib/pricing.ts` reste compatible avec les consommateurs existants. La valeur de conversion analytique reste celle de 90 minutes.
- Dans les articles, `{{cabinet.address}}` et les champs `{{price.couple60}}`, `{{price.couple90}}`, `{{price.firstDiscount}}`, `{{price.min}}` et `{{price.max}}` sont résolus lors de la génération du texte et du HTML. Une clé inconnue dans ces familles provoque une erreur. Relancer le build après chaque modification.

| Accompagnement | 60 minutes | 90 minutes |
|---|---:|---:|
| Individuel | 50 € | 65 € |
| Couple | 75 € | 90 € |
| Famille | 85 € | 100 € |

La première séance donne droit à 15 € de réduction. La remise solidaire de 10 € est prioritaire et non cumulable. Un tarif manuel prime à la création. Les montants persistés et transmis à Stripe sont en centimes. La confirmation conserve le montant enregistré si les options restent inchangées. En cas de changement, elle applique la nouvelle remise à la base enregistrée, dans la limite de cette base. La modale et le serveur utilisent `confirmationPriceCents`.

## Vérifications reproductibles

Construire séparément la référence et la branche avec Node 24.15.0 et le même environnement. Exécuter séquentiellement `npm run test:low`, `npm run lint`, `NODE_OPTIONS=--max-old-space-size=4096 npm run typecheck`, puis `npm run build`. Comparer avec `node scripts/diff-html-170.mjs --baseline <répertoire-dist-de-référence>` et lancer aussi `npm run diff:html-170`.

- 556 tests réussis dans 43 fichiers. Couverture ajoutée pour la grille, les remises, la conversion, le texte des articles, le formatage des courriels et les devis historiques.
- ESLint signale 12 avertissements et aucune erreur. Astro signale 8 indications et aucune erreur. Build réussi.
- Les deux sitemaps comportent les mêmes 32 URL. Sur 27 pages statiques, les titres, descriptions, textes, liens et identifiants sont conservés. Le comparateur HTML ne relève aucun écart avec la référence. Les cinq routes serveur ne sont pas couvertes par ce contrôle.
- Pa11y WCAG 2 AA sur les deux builds servis localement avec `A11Y_BASE_URL=http://127.0.0.1:4378 npm run audit:a11y`. Les 27 pages testées présentent les mêmes 81 erreurs de contraste sur 23 pages et 131 avertissements. Aucun ajout ni retrait par URL, code, sélecteur et message. Ces contrastes restent à corriger lors des lots vitrine.
- Aucun paiement, courriel réel, accès à un dossier patient ou changement de schéma. Les tests de formatage ne valident pas la réception d’un message en boîte mail.

## Points de vigilance avant déploiement

1. **Avoir partiel et report vidéo.** Le risque identifié au lot 3 concernait la facturation du montant brut après report. La [PR #208](https://github.com/tavianm/omf-therapie/pull/208) corrige le solde et a été intégrée à la branche V2. La désactivation automatique des liens antérieurs reste suivie dans [#209](https://github.com/tavianm/omf-therapie/issues/209).
2. **Changement futur de grille.** Un formulaire chargé avant la mise en ligne peut conserver une ancienne estimation. Le serveur recalcule le tarif à la soumission. Prévoir une vérification du devis avant toute hausse. Les montants actuels restent identiques.
3. **Tarif manuel nul.** Vérifier séparément la saisie de zéro dans le tiroir du poste de travail, où la valeur peut être remplacée par la grille.

Pour revenir à la version précédente, redéployer la révision de référence. Aucun recalcul des rendez-vous existants ni retour arrière SQL n’est requis.

## Inventaire de référence

Les chemins proviennent du sitemap généré. Les identifiants incluent les ancres de navigation et les identifiants techniques présents dans le HTML statique. La présence d’une route privée dans ce relevé ne renseigne pas sur son contenu.

| URL | Titre ou rendu | Identifiants HTML |
|---|---|---|
| `/` | Oriane Montabonnet — Psychopraticienne à Castelnau-le-Lez \| Thérapie individuelle, couple, famille | `cookieyes`, `main-content`, `home`, `hero-title`, `intro-title`, `about`, `services`, `process`, `qualifications`, `pricing` |
| `/a-propos/` | À propos — Oriane Montabonnet, Psychopraticienne à Castelnau-le-Lez | `cookieyes`, `main-content` |
| `/accessibilite/` | Déclaration d'accessibilité — OMF Thérapie | `cookieyes`, `main-content` |
| `/blog/` | Blog thérapie et bien-être près de Montpellier \| Oriane Montabonnet | `cookieyes`, `main-content` |
| `/blog/accompagner-transitions-vie-serenite/` | Accompagner les transitions de vie avec sérénité \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `comprendre-le-processus-de-transition`, `1-la-fin`, `2-la-zone-neutre`, `3-le-nouveau-départ`, `stratégies-pour-traverser-les-transitions-avec-plus-de-sérénité`, `accueillir-ses-émotions`, `cultiver-la-flexibilité-psychologique`, `maintenir-certains-repères`, `donner-du-sens-au-changement`, `prendre-soin-de-soi`, `quand-chercher-un-accompagnement` |
| `/blog/comprendre-langages-amour/` | Comprendre les langages de l'amour : une clé pour mieux aimer et être aimé \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `-1-les-paroles-valorisantes`, `-2-les-moments-de-qualité`, `-3-les-cadeaux`, `-4-les-services-rendus`, `-5-le-toucher-physique`, `-apprendre-à-parler-la-langue-de-lautre` |
| `/blog/cultiver-estime-de-soi-quotidien/` | Cultiver l'estime de soi au quotidien \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `comprendre-lestime-de-soi`, `pratiques-quotidiennes-pour-renforcer-lestime-de-soi`, `1-cultiver-la-bienveillance-envers-soi-même`, `2-honorer-ses-besoins-et-ses-limites`, `3-développer-ses-compétences`, `4-cultiver-la-gratitude`, `transformer-les-échecs-en-opportunités-dapprentissage` |
| `/blog/deconstruire-tabous-therapie/` | Déconstruire les tabous sur la thérapie : ce n'est pas seulement pour 'les autres' \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `la-thérapie--un-acte-de-courage-pas-de-faiblesse`, `les-mythes-à-déconstruire`, `un-outil-de-développement-personnel-universel`, `au-delà-des-crises--la-thérapie-préventive`, `les-différentes-formes-de-thérapie`, `un-investissement-pour-soi`, `comment-choisir-son-thérapeute-`, `les-bénéfices-à-long-terme`, `conclusion`, `commencer-une-thérapie-près-de-montpellier` |
| `/blog/gerer-anxiete-quotidien-techniques-conseils/` | Gérer l'anxiété au quotidien : techniques et conseils pratiques \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `comprendre-lanxiété`, `techniques-de-respiration-pour-calmer-lanxiété`, `limportance-de-lactivité-physique`, `restructuration-cognitive`, `accompagnement-de-lanxiété-à-castelnau-le-lez` |
| `/blog/gestion-stress-anxiete-montpellier/` | Anxiété et stress à Montpellier : comment s'en libérer avec la thérapie \| Blog — Oriane Montabonnet | `cookieyes`, `main-content` |
| `/blog/impact-mots-langage-mal-etre/` | L'impact des mots : quand le langage alimente le mal-être \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `le-pouvoir-des-mots-sur-notre-psyché`, `les-mots-répétés-deviennent-des-vérités-personnelles`, `limpact-du-discours-intérieur-négatif`, `comment-les-mots-façonnent-notre-perception-de-la-réalité`, `transformer-son-langage-pour-transformer-sa-vie`, `reformulations-positives`, `stratégies-pour-développer-un-dialogue-intérieur-plus-constructif`, `limportance-de-la-bienveillance-dans-le-dialogue-intérieur`, `conclusion` |
| `/blog/relation-alimentation-sante-mentale/` | La relation entre alimentation et santé mentale \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `laxe-intestin-cerveau`, `les-aliments-qui-favorisent-le-bien-être-mental`, `les-aliments-à-limiter-pour-préserver-sa-santé-mentale`, `vers-une-alimentation-consciente` |
| `/blog/renforcer-communication-couple/` | Renforcer la communication dans le couple \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `les-obstacles-à-une-communication-saine`, `les-principes-dune-communication-efficace`, `1-pratiquer-lécoute-active`, `2-utiliser-le-je-plutôt-que-le-tu`, `3-choisir-le-bon-moment`, `la-technique-du-temps-déchange-structuré`, `quand-chercher-de-laide` |
| `/blog/therapie-couple-montpellier-guide/` | Thérapie de couple à Montpellier : quand consulter et comment ça se passe \| Blog — Oriane Montabonnet | `cookieyes`, `main-content` |
| `/blog/troubles-comportement-alimentaire-comprendre-accompagner/` | Les troubles du comportement alimentaire : comprendre et accompagner \| Blog — Oriane Montabonnet | `cookieyes`, `main-content`, `les-principaux-troubles-du-comportement-alimentaire`, `lanorexie-mentale`, `la-boulimie`, `lhyperphagie-boulimique`, `lorthorexie`, `les-signes-dalerte`, `les-facteurs-de-risque`, `lapproche-thérapeutique`, `suivi-médical`, `suivi-nutritionnel`, `psychothérapie`, `soutenir-un-proche-atteint-dun-tca` |
| `/blog/trouver-psychopraticien-montpellier/` | Comment trouver un psychopraticien à Montpellier : guide pratique 2026 \| Blog — Oriane Montabonnet | `cookieyes`, `main-content` |
| `/cgv/` | Conditions Générales de Vente — OMF Thérapie | `cookieyes`, `main-content` |
| `/confidentialite/` | Politique de confidentialité — OMF Thérapie | `cookieyes`, `main-content` |
| `/contact/` | Contact \| Oriane Montabonnet — Psychopraticienne à Castelnau-le-Lez | `cookieyes`, `main-content`, `name`, `email`, `phone`, `message` |
| `/login/` | Rendu serveur | — |
| `/mentions-legales/` | Mentions légales — OMF Thérapie | `cookieyes`, `main-content` |
| `/mes-rdvs/` | Rendu serveur | — |
| `/poste-travail/` | Rendu serveur | — |
| `/rdv/accepter-report/` | Rendu serveur | — |
| `/rdv/merci/` | Rendu serveur | — |
| `/rendez-vous/` | Prendre rendez-vous — OMF Thérapie | `cookieyes`, `booking-link-error`, `booking-link-error-message` |
| `/services/` | Mes Services — Thérapie à Castelnau-le-Lez \| Oriane Montabonnet | `cookieyes`, `main-content` |
| `/services/anxiete-montpellier/` | Anxiété à Castelnau-le-Lez — Aide & Accompagnement \| Oriane Montabonnet | `cookieyes`, `main-content`, `section-definition`, `section-formes`, `section-tcce`, `section-deroulement`, `section-tarifs`, `section-faq` |
| `/services/therapie-de-couple/` | Thérapie de couple à Castelnau-le-Lez \| Oriane Montabonnet — Psychopraticienne | `cookieyes`, `main-content`, `signes-therapie-couple-mtp`, `tcce-couple-fonctionnement` |
| `/services/therapie-familiale/` | Thérapie familiale à Castelnau-le-Lez \| Oriane Montabonnet — Psychopraticienne | `cookieyes`, `main-content` |
| `/services/therapie-individuelle/` | Thérapie individuelle à Castelnau-le-Lez \| Oriane Montabonnet — Psychopraticienne | `cookieyes`, `main-content`, `outils-tcce-seances`, `choisir-therapeute-mtp` |
| `/services/troubles-alimentaires/` | Troubles alimentaires à Castelnau-le-Lez \| Oriane Montabonnet — Psychopraticienne | `cookieyes`, `main-content` |
