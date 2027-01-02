# Codebase Audit: architecture documentaire AIDD de la V2

Les 17 imports Codex fonctionnent comme références de fichiers. Le principal risque vient des procédures concurrentes. Aucune copie intégrale entre les deux corpus ne justifie une suppression automatique.

- **Date**: 2027_01_02
- **Scope**: `codex/v2-vitrine-statique` à partir de `3d1a9e3`, changements locaux inclus, sans comparaison de branches.
- **Health**: good
- **Findings**: 0 critical, 9 major, 6 minor

La cote « good » signifie uniquement qu’aucun constat critique n’a été établi. Les consignes à risque restent à corriger. Les efforts S et M correspondent respectivement à moins d’une heure et moins d’une journée.

## Findings

| Sev | Category | Location | Issue | Suggested fix | Effort |
| --- | --- | --- | --- | --- | --- |
| 🟡 | architecture | `docs/LOCAL_DEV.md:293` | A01. Le dépannage propose de supprimer les volumes après une erreur SQL. Une erreur de transaction comme celle de 016 peut se corriger sans perdre les données. | Diagnostiquer les journaux et la dernière migration réussie avant toute reprise. Réserver la suppression à une base jetable explicitement identifiée. | S |
| 🟡 | architecture | `AGENTS.md:134` | A02. La dernière migration annoncée est 008. Même borne dans guides/troubleshooting.md:114, guides/deployment.md:37 et standards/backend-patterns.md:24. INFRA.md:41 ne montre que 001. Le dépôt va jusqu’à 022, y compris les droits des avoirs. | Référencer le répertoire ordonné, distinguer la compatibilité locale et documenter une transaction par migration. Contrôler 021 et 022 sans présumer leur déploiement. | M |
| 🟡 | architecture | `aidd_docs/memory/testing.md:30` | A03. Le script conseillé crée .env depuis .env.example (tools/worktree-setup.sh:8). LOCAL_DEV.md:271 conserve alors ce fichier au lieu du modèle local. Les fichiers privés V2 ne suivent pas un clone et Compose ne monte que 001–003 par défaut. | Préparer un démarrage local versionné sans secrets, avec ports sur boucle locale et migrations complètes. Vérifier les hôtes avant le seed et refuser d’écraser un .env. | M |
| 🟡 | architecture | `docs/INFRA.md:162` | A04. Le compte de service et le partage d’agenda ne suffisent pas. Hors simulation, src/lib/google-calendar.ts:448 exige le client OAuth persistant et la ligne 301 indique que le jeton initial d’environnement est ignoré. | Documenter la reconnexion admin, la persistance et le diagnostic séparément du calendrier fictif. | M |
| 🟡 | architecture | `docs/architecture/index.md:62` | A05. Le schéma laisse croire que tout avoir solde la séance. Un avoir partiel laisse un solde Stripe, comme l’indiquent memory/integration.md et le registre V2 pour la PR 208. | Documenter les cas 0 €, solde positif et séance déjà réglée. Pour 65 € moins 20 €, vérifier 45 € lors du report. Distinguer l’invalidation des anciens liens, reportée. | S |
| 🟡 | architecture | `docs/standards/testing.md:9` | A06. Les tests PostgreSQL sont confondus avec les tests unitaires. Les listes de revue et de déploiement omettent des étapes CI. .dev/stack.yml:71 qualifie le typage de consultatif. | Aligner les listes sur .github/workflows/ci.yml:54–110. Signaler les suites ignorées si PostgreSQL manque. Conserver test:low et les étapes séquentielles sous WSL. | M |
| 🟡 | architecture | `docs/processes/dev-process.md:94` | A07. Partir systématiquement de main fait perdre le contexte local V2. docs/contributing.md:19 renvoie aussi aux worktrees Claude. | Consigner l’exception V2 de memory/vcs.md. Vérifier branche et changements locaux avant tout changement de contexte. Garder main comme référence de comparaison. | S |
| 🟡 | architecture | `aidd_docs/memory/browser-automation.md:38` | A08. La mémoire active décrit un pont de débogage sur toutes les interfaces et un ancien problème ZCode. Son état actuel sur Windows est inconnu. | Retirer ce procédé des consignes automatiques après validation, préférer le navigateur Codex ou les tests locaux isolés. Vérifier séparément la configuration hôte sans ouvrir de port. | S |
| 🟡 | architecture | `docs/architecture/index.md:40` | A09. EmailJS côté client contredit memory/forms.md, src/hooks/useContactForm.ts:40 et src/pages/api/contact.ts. Cela change le lieu de validation et de traitement des messages. | Décrire le POST serveur, Resend et le transport SMTP local. Vérifier la réception dans Mailpit. | S |
| 🟢 | architecture | `AGENTS.md:3` | A10. Astro 5 et Node 22 sont repris dans les consignes, docs/architecture/index.md:7 et 70, guides/deployment.md:10 et standards/configuration.md:59. package.json:48 déclare Astro 7 et .nvmrc fixe Node 24.15.0. | Pointer vers les manifestes. Préserver le contexte historique de l’ADR accepté. | S |
| 🟢 | architecture | `aidd_docs/GUIDELINES.md:7` | A11. Les règles et niveaux de validation sont des exemples. CONTRIBUTING.md conserve des champs à remplir et README.md:13 généralise le branchement des assistants. | Décrire Codex seul, la priorité des sources et le processus de validation en renvoyant aux guides existants. | S |
| 🟢 | architecture | `aidd_docs/memory/README.md:20` | A12. Les 17 liens de l’index généré répètent le chemin depuis la racine. Leur résolution relative échoue, contrairement aux imports AGENTS.md. | Corriger le générateur en amont et tester les liens après régénération. Éviter la retouche manuelle du bloc. | M |
| 🟢 | architecture | `docs/standards/frontend-patterns.md:11` | A13. Navbar.tsx reste l’exemple d’îlot dans ce guide et AGENTS.md:52. La V2 locale utilise src/components/layout/Navbar.astro. | Lors de la validation de la vitrine, choisir un îlot effectivement hydraté comme exemple. | S |
| 🟢 | architecture | `AGENTS.md:116` | A14. Les créneaux fictifs sont réduits au mercredi et le mode Stripe est attribué à la seule clé fictive. standards/configuration.md:25 répète ce raccourci. | Citer LOCAL_DEV.md et src/lib/stripe.ts:129. Vérifier mercredi et jeudi au cabinet, lundi, mardi et vendredi en vidéo, et le jeton local. | S |
| 🟢 | architecture | `aidd_docs/tasks/2026_09/2026_09_11_poste-travail-proposition-b/plan.md:1` | A15. Un plan historique sans statut peut fausser la reprise automatique. Les deux autres plan.md portent reviewed. | Identifier le dossier actif dans l’index des tâches. Qualifier l’ancien plan après vérification de son issue, sans lui attribuer un état supposé. | S |

## Top actions

1. **Sécuriser le démarrage et le dépannage** (A01–A04, A08, A14). Vérifier sur un nouveau volume isolé que chaque migration passe, que le deuxième démarrage conserve le compte et que les flux locaux restent locaux.
2. **Aligner les parcours et les contrôles** (A05–A07, A09–A10, A13). Relire les guides avec les tests de report, la CI et le code du worktree. Une revue doit pouvoir retrouver chaque commande dans son fichier de définition.
3. **Réduire les copies durables** (A11–A12, A15). Publier un index de responsabilité, tester les liens relatifs et demander validation avant toute suppression de mémoire. Conserver les preuves datées.

## Coverage

- **Scanned**: architecture
- **Skipped**: none

Le périmètre est la configuration documentaire du projet. Les services distants, la configuration Windows effective, le contenu des secrets et les autres piliers applicatifs ne font pas partie de cette revue. Aucun test applicatif relancé.

**Méthode et limites**

Inventaire avant création du rapport. Les 17 chemins importés par AGENTS.md sont distincts et existent. Le README de mémoire reste hors imports. Les dossiers internal et external ne contiennent que leurs fichiers de maintien. Les quatre services Docker étaient en cours d’exécution. Le contrôle de mémoire AIDD passe, ce qui ne valide pas les faits.

Comparaison par empreinte des 18 documents Markdown ou MDX de docs avec les 49 d’aidd_docs (18 de mémoire, 3 de gouvernance et 28 de tâches). Zéro fichier identique entre corpus. Vérification des cibles locales des liens Markdown simples hors ancres, puis comparaison thématique avec le code. Les historiques et les dix fichiers de memory-bank ont fait l’objet d’un inventaire, sans revalidation de chaque fait historique.

**Répartition recommandée des responsabilités**

| Sources de docs/ | Mémoire AIDD correspondante | Décision proposée |
| --- | --- | --- |
| LOCAL_DEV.md, guides/troubleshooting.md | deployment, database, testing, browser-automation | Conserver la procédure dans LOCAL_DEV. Le dépannage renvoie à celle-ci et traite les symptômes. |
| INFRA.md, guides/deployment.md | ecosystem, deployment, integration, auth | Séparer configuration distante et liste de contrôle de livraison. Décrire les accès de Codex séparément des appels de l’application. |
| architecture/index.md, patterns.md, ADR-001 et son meta.json, standards/backend-patterns.md | architecture, codebase-map, api, auth, database | Garder les motifs de conception dans l’ADR, les exemples dans les standards et les contraintes courtes en mémoire. |
| architecture/ubiquitous-language.md, seo-offpage-guide.md | project-brief, integration | Conserver le glossaire et les actions SEO. Les horaires SEO concordent avec les jours au cabinet. Reprendre les coordonnées depuis la configuration du cabinet. |
| contributing.md, processes/dev-process.md, issue-management.md | vcs, backlog | Conserver les procédures humaines et la règle de clôture après déploiement. Renvoyer au registre pour les exceptions V2. |
| standards/testing.md, code-review.md, configuration.md | testing, coding-assertions, deployment | CI et scripts npm font foi pour les commandes. Distinguer le contrôle Pa11y obligatoire avant PR visuelle des étapes automatisées. |
| standards/frontend-patterns.md | design, forms, navigation | Conserver exemples et accessibilité. Distinguer la convention du slash final du réglage Astro ignore, comme dans architecture/patterns.md:54. |
| audits/2026-07-rgpd-patient-data.md | backlog et dossiers de tâches | Conserver la preuve datée. Ne pas en déduire une conformité actuelle. |

Les trois fichiers de gouvernance AIDD orientent la contribution. AGENTS.md charge la mémoire. Les tâches portent les décisions et preuves de lot. Les anciens CLAUDE.md, memory-bank et .dev ne doivent pas imposer une deuxième procédure à Codex. Aucun déplacement ni archivage effectué.
