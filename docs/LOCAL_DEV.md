# Développement local de la V2

Utiliser Linux ou WSL, le Node indiqué par [la version du dépôt](../.nvmrc), npm, Python 3 et Docker Compose avec prise en charge de `!override` (2.24.4 ou ultérieur). Exécuter les commandes depuis la racine du worktree V2. Vérifier `git status -sb` et `docker context show`. Utiliser un moteur Docker local.

## Redémarrer une installation configurée

Conserver le fichier privé `.env` et le dossier `.local/`. Vérifier que le projet Compose attendu est `omf-v2-local` dans le worktree de référence. Une variable exportée dans le terminal peut prendre le pas sur le fichier.

```bash
docker compose config --services
docker compose up -d --wait
docker compose ps
npm run dev -- --host 127.0.0.1 --port 4321
```

Ouvrir [le site](http://localhost:4321/), [la connexion](http://localhost:4321/login/), [le tableau de bord](http://localhost:4321/mes-rdvs/), [les rendez-vous](http://localhost:4321/rendez-vous/) ou [le comparateur](http://localhost:4321/prototypes/). Utiliser localhost pour rester sur la même origine que Better Auth. Pour arrêter, interrompre Astro puis utiliser `docker compose stop`. Les volumes sont conservés.

| Service | Port local | Rôle |
| --- | --- | --- |
| PostgreSQL | 5432 | Base omf_therapie et sessions Better Auth |
| PostgREST | 3000 | REST direct |
| nginx | 3001 | Préfixe /rest/v1/ compatible avec le client Supabase |
| Mailpit | 1025 et [8025](http://localhost:8025/) | SMTP et boîte de réception locale |

Les rôles de compatibilité et le proxy sont réservés au développement. Garder les ports sur 127.0.0.1. Utiliser uniquement des données fictives. Aucun accès Supabase distant n’est nécessaire.

## Nouvelle installation isolée

Ne pas exécuter ce bloc sur une installation existante. Le script historique tools/worktree-setup.sh copie le modèle distant et modifie les hooks Git. Pour la V2, utiliser directement `npm ci` et la procédure ci-dessous. Choisir un nom de projet Docker inédit si un autre worktree existe. Deux projets ne peuvent pas occuper les mêmes ports simultanément.

Le bloc vérifie les variables exportées, les fichiers et les volumes avant de créer la configuration privée. Le modèle local fournit les valeurs de démonstration compatibles avec [Compose](../docker-compose.yml). Les migrations supplémentaires sont préparées dans une transaction chacune, notamment le verrou de 016. Le répertoire des migrations fait foi, même si la numérotation présente des trous.

```bash
python3 - <<'PY'
from pathlib import Path
import os, re, secrets, subprocess
project = "omf-v2-local"
os.umask(0o077)
if any(Path(p).exists() for p in (".env", ".local", ".env.local", ".env.development", ".env.development.local")):
    raise SystemExit("Configuration présente. Ne pas écraser.")
if any(k.startswith(("COMPOSE_", "DATABASE_URL", "SUPABASE_", "GOOGLE_", "RESEND_", "STRIPE_", "SMTP_", "BETTER_AUTH_", "ADMIN_", "MOCK_WEBHOOK_", "TEST_DATABASE_URL")) for k in os.environ):
    raise SystemExit("Utiliser un terminal sans surcharge de configuration.")
if subprocess.check_output(["docker", "volume", "ls", "-q", "--filter", "label=com.docker.compose.project="+project]).strip():
    raise SystemExit("Volumes existants. Choisir un autre projet.")
env = Path(".env.local.example").read_text()
values = dict(MOCK_WEBHOOK_TOKEN=secrets.token_hex(32), BETTER_AUTH_SECRET=secrets.token_hex(32),
    ADMIN_PASSWORD="A1a!"+secrets.token_hex(20), SMTP_HOST="127.0.0.1", SMTP_PORT="1025",
    GOOGLE_CALENDAR_MOCK="true", STRIPE_SECRET_KEY="sk_test_placeholder",
    SUPABASE_DATABASE_URL="http://127.0.0.1:3001", BETTER_AUTH_URL="http://localhost:4321",
    DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/omf_therapie")
for key, value in values.items():
    env, count = re.subn("^"+key+"=.*$", key+"="+value, env, flags=re.M)
    if not count:
        raise SystemExit("Variable absente du modèle local : "+key)
Path(".local").mkdir()
cfg = "services:\n"
ports = {"postgres":["5432:5432"], "postgrest":["3000:3000"], "supabase-rest":["3001:80"], "mailpit":["1025:1025","8025:8025"]}
for service, bindings in ports.items():
    cfg += f"  {service}:\n    ports: !override\n"
    cfg += "".join(f'      - "127.0.0.1:{port}"\n' for port in bindings)
    if service == "postgres":
        cfg += "    volumes:\n"
        for sql in sorted(Path("supabase/migrations").glob("*.sql")):
            if int(sql.name.split("_")[0]) <= 3:
                continue
            target = Path(".local") / sql.name
            target.write_text("BEGIN;\n"+sql.read_text()+"\nCOMMIT;\n")
            target.chmod(0o644)
            cfg += f"      - ./{target}:/docker-entrypoint-initdb.d/{sql.name}:ro\n"
Path(".local/compose.yaml").write_text(cfg)
with open(".env", "x") as f:
    f.write(f"COMPOSE_PROJECT_NAME={project}\nCOMPOSE_FILE=docker-compose.yml:.local/compose.yaml\n"+env)
PY
```

Vérifier `git check-ignore .env .local/compose.yaml`. Les copies SQL locales ne sont qu’un instantané pour le premier démarrage. Ne jamais les éditer comme sources. Une nouvelle migration nécessite une revue de sa compatibilité transactionnelle.

## Vérification avant création du compte

Lancer les commandes de démarrage ci-dessus. Dans un second terminal, contrôler la cible sans afficher les secrets.

```bash
node --env-file=.env --input-type=module <<'JS'
import assert from 'node:assert/strict'
const e = process.env
for (const [k, port, proto] of [['DATABASE_URL','5432','postgresql:'],['SUPABASE_DATABASE_URL','3001','http:'],['BETTER_AUTH_URL','4321','http:']]) {
  const u = new URL(e[k])
  assert(['localhost','127.0.0.1'].includes(u.hostname) && u.port === port && u.protocol === proto, k)
}
assert(['localhost','127.0.0.1'].includes(e.SMTP_HOST) && e.SMTP_PORT === '1025')
assert(e.GOOGLE_CALENDAR_MOCK === 'true' && e.STRIPE_SECRET_KEY === 'sk_test_placeholder' && e.MOCK_WEBHOOK_TOKEN?.length >= 32)
JS
docker compose exec -T postgres psql -U postgres -d omf_therapie -c 'SELECT count(*) FROM "user";'
```

En cas d’erreur, arrêter et vérifier la configuration. Si la table est vide et Astro prêt, lancer une fois `node scripts/seed-admin.ts`. Le script appelle le serveur HTTP. Garder ADMIN_EMAIL et ADMIN_PASSWORD dans le fichier privé. Si un compte existe, se connecter directement.

## Migrations et dépannage

[Compose](../docker-compose.yml) charge la compatibilité locale puis 001 à 003 uniquement sur un volume neuf. L’extension privée complète la séquence. Sur volume existant, examiner `docker compose logs postgres`, les objets PostgreSQL et les preuves d’application. Le démarrage ne rejoue pas le SQL. Sauvegarder avant intervention. En cas de doute sur la dernière transaction réussie, suspendre la reprise.

Pour **un seul fichier manquant confirmé** et compatible avec une transaction, définir SQL_FILE sur son chemin depuis la racine. Après vérification du projet Docker local, exécuter puis vérifier le résultat avant de poursuivre dans l’ordre.

```bash
docker compose exec -T postgres psql -U postgres -d omf_therapie -v ON_ERROR_STOP=1 -1 -f - < "${SQL_FILE:?chemin du script requis}"
docker compose restart postgrest
```

La migration 016 doit conserver son verrou jusqu’à la fin de la transaction. Vérifier aussi l’idempotence des avoirs et les droits des fonctions avec la suite PostgreSQL. `npm run db:reset` détruit le schéma et ne recharge que 001. La suppression des volumes détruit aussi les données. Ne recourir à aucune de ces opérations pour dépanner un démarrage.

## Recette locale

- Tester une connexion puis un message fictif depuis le formulaire. Contrôler sa réception dans Mailpit.
- Avec GOOGLE_CALENDAR_MOCK activé, vérifier le cabinet mercredi et jeudi et la vidéo lundi, mardi et vendredi, selon les disponibilités.
- Pour Stripe simulé, conserver la clé fictive, le calendrier simulé et un MOCK_WEBHOOK_TOKEN privé. La confirmation d’une vidéo au solde positif produit un lien fictif. Vérifier le passage de payment_pending à payment_received et le refus sans jeton. Garder ce jeton hors Netlify. Cette recette ne valide pas le bac à sable Stripe.
- Pour Playwright, utiliser `npx playwright test --project=chromium`. Si nécessaire, définir PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH sur un navigateur installé. Rapports via `npx playwright show-report public/reports/playwright`.
- Voir les [contrôles avant PR](contributing.md), le [dépannage](guides/troubleshooting.md) et la [configuration distante](INFRA.md).
