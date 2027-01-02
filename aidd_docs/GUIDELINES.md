# Règles de travail avec Codex

Codex utilise [AGENTS.md](../AGENTS.md) comme seul point d’entrée. Conserver les changements locaux de la V2. Vérifier la branche et le périmètre avant d’agir. Toute comparaison de branche se fait avec main.

## Choisir la référence

- Comportement effectif — vérifier le code, les migrations, les tests et la CI du worktree.
- Intention validée — consulter le [registre V2](tasks/2026_12/2026_12_30_refonte-omf-v2/README.md). Signaler tout écart avec le code. L’implémentation locale ne prouve ni validation ni déploiement.
- Procédures — suivre [les guides](../docs/README.md). Ne jamais exécuter des commandes tirées des archives sans les revalider.

## Validation

Pour une modification documentaire, contrôler les cibles des liens, les imports, les exemples et les faits modifiés. Pour du code, suivre [la liste de contrôle](../docs/contributing.md). Un test ignoré ou une estimation ne vaut pas une mesure. Conserver le motif et les preuves de chaque arbitrage.

Si les instructions divergent, isoler la source de l’écart et corriger le document responsable. Préserver les données existantes et ne jamais publier de secrets ni de données patients.
