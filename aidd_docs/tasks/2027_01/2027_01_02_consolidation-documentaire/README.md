# Consolidation documentaire de la V2

**2 janvier 2027 · Décision du porteur du projet · Application locale sur `codex/v2-vitrine-statique`**

Le [registre de la refonte](../../2026_12/2026_12_30_refonte-omf-v2/README.md) porte la décision. L’[audit initial](../2027_01_02_audit/architecture.md) reste une photographie antérieure aux modifications. Les numéros de ligne qu’il cite ne décrivent plus les fichiers consolidés.

## 1. Sécuriser le développement

| Constat | Décision et motif | Vérification |
| --- | --- | --- |
| A01 | Dans [le guide local](../../../../docs/LOCAL_DEV.md), diagnostiquer et sauvegarder avant toute reprise. Retirer la suppression des volumes du dépannage. | Vérifier les journaux et la dernière migration réussie. Conserver les volumes de la V2. |
| A02 | Prendre [le répertoire SQL](../../../../supabase/migrations/) pour référence. Éviter les bornes périmées et isoler la compatibilité locale. | Initialisation temporaire jusqu’à 022, verrou de 016 dans sa transaction, contrôle des droits ci-dessous. |
| A03 | Versionner une recette locale dans le guide. Elle refuse les fichiers existants, réserve les ports à la boucle locale et crée des valeurs privées par installation. Le script dev-core historique reste hors du parcours V2. | Test sur copie isolée, refus de réexécution et contrôle des paramètres. Les installations existantes conservent leurs fichiers. |
| A04 | Utiliser le [flux OAuth persistant](../../../../docs/INFRA.md) sur les environnements distants. La simulation locale reste indépendante des identifiants Google. | Confrontation aux routes admin et au client OAuth du serveur, sans reconnexion distante. |
| A14 | Centraliser les conditions de simulation et les jours de consultation dans le guide local. | Concordance avec les contrôles du jeton, du mode développement et de la boucle locale. Le bac à sable Stripe reste distinct. |

## 2. Harmoniser les références

| Constat | Décision et motif | Vérification |
| --- | --- | --- |
| A05 | Décrire dans [l’architecture](../../../../docs/architecture/index.md) les soldes nul et positif et le report déjà réglé. Ne jamais déduire qu’un ancien lien Stripe a été invalidé. | Exemple de 65 € avec 20 € d’avoir, reste 45 €. La demande #209 reste distincte. |
| A06 | Centraliser les contrôles dans [le guide de contribution](../../../../docs/contributing.md). Distinguer CI, exécution WSL et accessibilité avant PR visuelle. | Comparaison avec les scripts npm et les deux jobs CI. Une suite PostgreSQL ignorée doit être signalée. |
| A07 | Partir du worktree V2 et préserver les modifications locales. Main reste la seule base de comparaison éventuelle. | [Processus Git](../../../../docs/processes/dev-process.md) et mémoire VCS alignés. Aucune fusion ou comparaison de branches. |
| A09 | Décrire la validation serveur du contact et le choix du transport de courriel. | Vérification du hook, de la route et de la bibliothèque de transport. |
| A10 | Référencer les manifestes et la version Node du dépôt. Garder la date technique des textes historiques. | Vérification de .nvmrc, package.json, workflow et métadonnées dev-core. |
| A13 | Prendre ContactForm et BookingWizard comme exemples d’hydratation. | La navigation du worktree utilise Navbar.astro. Aucun choix graphique déduit. |

## 3. Finaliser AIDD

| Constat | Décision et motif | Vérification |
| --- | --- | --- |
| A08 | Préférer les contrôles navigateur locaux sans écoute réseau de débogage. | L’ancienne procédure de pont Windows n’est plus chargée. Aucun réglage réseau de la machine modifié ou attesté. |
| A11 | [AGENTS.md](../../../../AGENTS.md) est le point d’entrée Codex. [Les règles](../../../GUIDELINES.md) déterminent les sources et [les conventions](../../../CONTRIBUTING.md) indiquent où écrire. | Bloc d’imports préservé. Aucun raccordement à un autre assistant. |
| A12 | Régénérer les liens de l’index depuis les imports avec des chemins relatifs au README. | Contrôler les 17 cibles après synchronisation. Le générateur externe n’a pas été modifié. Recontrôler l’index après régénération par le plugin. |
| A15 | Distinguer le lot V2 et les anciens plans dans [l’index des tâches](../../README.md). | Aucune livraison supposée pour l’ancien plan d’administration. Les décisions graphiques restent dans le registre. |

## 4. Archiver sans perte

Le [tableau de correspondance](../../../../docs/archive/README.md) conserve les dix fichiers de l’ancienne mémoire et les instructions Claude. Le nom historique de ce dernier fichier a changé pour éviter sa détection comme instruction active. Les contenus ont été comparés octet par octet avec la révision locale `3d1a9e3`. Les liens actifs renvoient vers les sources actuelles. La pause de réservation, les fils de courriels et les deux ADR portant le numéro 001 sont explicités.

Conserver les archives pour consulter les motifs des choix passés. Pour rétablir un texte, vérifier ses conventions contre le code et reporter uniquement les éléments encore valides. Ne pas réactiver automatiquement les anciennes instructions.

## 5. Contrôler la consolidation

- Résultats sur 84 documents (AGENTS.md, docs et aidd_docs) — 290 cibles locales vérifiées, aucune cible manquante. Aucun script npm inconnu dans les guides actifs. Les 11 originaux archivés restent identiques.
- Contrôle AIDD de mémoire, vérification du point d’entrée Codex, du rapport initial et des 17 imports. Résolution des liens Markdown relatifs simples et des ancres locales rencontrées. Contrôle des commandes npm des guides actifs et des espaces Git.
- Essai de la recette sur une copie de la configuration du dépôt. Projet Docker séparé, PostgreSQL sur stockage temporaire en mémoire, aucun port PostgreSQL publié pour cet essai. Les ports de la recette originale ont été inspectés dans la configuration Compose résolue.
- PostgreSQL initialisé sans rendez-vous. La dernière migration a été exécutée. Le droit d’exécution de consume_credits est refusé à anon et accordé à service_role. Le conteneur et le réseau temporaires ont été retirés. Les quatre services du projet local sont restés actifs.
- Périmètre documentaire. Les tests applicatifs complets, la CI, les opérations en préproduction ou production et les changements au moteur de génération AIDD sont hors de cette vérification.
