# Trois accueils à départager

[Registre des décisions et des arbitrages V2](README.md)

Le choix reste ouvert. Le document de conception demande de confronter la photographie actuelle au portrait d’Oriane. La troisième piste explore une entrée par motif de consultation. Les trois pages conservent les services, les qualifications, les tarifs et les questions fréquentes.

| Piste | Première impression et parcours | Ordinateur | Mobile |
|---|---|---|---|
| A · Nature | La photo actuelle installe une ambiance calme. L’introduction explique ensuite l’approche du cabinet. Vérifier si le métier est clair malgré l’évocation du yoga. | [1440 px](accueils/nature1440.jpg) | [390 px](accueils/nature390.jpg) |
| B · Portrait | Le portrait et la présentation d’Oriane ouvrent la page. Vérifier la confiance ressentie et le cadrage mobile. | [1440 px](accueils/portrait1440.jpg) | [390 px](accueils/portrait390.jpg) |
| C · Parcours | Cinq liens orientent vers les services. Le tarif est directement accessible. Vérifier si les personnes qui hésitent entre plusieurs motifs trouvent leur chemin. | [1440 px](accueils/parcours1440.jpg) | [390 px](accueils/parcours390.jpg) |

## Comparaison locale

Lancer `npm run dev` puis ouvrir [le comparateur](http://localhost:4321/prototypes/). Le bouton mobile limite le cadre à 390 px. Le lien « Pleine page » ouvre la version choisie. Pour une compilation locale avec ces routes, utiliser `OMF_PROTOTYPES=1 npm run build`. La compilation ordinaire les exclut. La racine de la branche reprend provisoirement A.

## Recommandation en attente de validation

Privilégier B avec les cinq raccourcis de C sous le portrait si Oriane valide l’image et le texte. Cette combinaison reste à prototyper. Tester la facilité à trouver une thérapie de couple, son prix puis la prise de rendez-vous, sans soumettre le formulaire. Garder la photo de A comme référence de continuité.

## Vérifications locales

Les trois pages ont été ouvertes sous Chromium à 320, 390, 768, 1024 et 1440 px sans débordement horizontal après correction de la grille d’introduction. À 390 px, Échap referme le menu et rend le focus à son bouton. Les cinq destinations des services répondent en HTTP 200. Les ancres internes du contenu ont une cible. Aucun îlot React hydraté sur ces accueils. Ces contrôles ne couvrent ni une prise de rendez-vous réelle ni un audit WCAG complet.
