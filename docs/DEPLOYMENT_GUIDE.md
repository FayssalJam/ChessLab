# Livraison et retour arrière

[Plan](README.md) · [Tests](TESTING_STRATEGY.md) · [Droits de distribution](DATA_SOURCES_AND_LICENSES.md)

## Aujourd'hui

Prérequis de reproduction standard, environnement propre avec Node et npm compatibles avec le verrou, accès autorisé au registre. L'audit a exercé directement les entrées Node précisées dans [l'audit](AUDIT.md).

```sh
npm ci
npm run validate
npm run build
npm run preview
```

Pour le développement local utiliser `npm run dev`. La prévisualisation sert à vérifier `dist/` localement. Pour une diffusion statique, vérifier le chemin relatif Vite, l'accès HTTPS, le type MIME `application/wasm`, le chargement du Worker depuis le sous-chemin réel et le retour OAuth. Ne distribuer aucun paquet avant vérification des notices et sources correspondantes. Le client fonctionne sans API ChessLab.

## API locale et PostgreSQL

### Démonstration isolée de la migration

Depuis la racine, utiliser Node 24.12 ou plus récent et les outils d’une même installation de PostgreSQL 17 (`initdb`, `pg_ctl`, `psql`, `pg_dump`, `createdb`, `pg_restore`). Le [banc de test](../server/tests/cluster.mjs) crée puis retire son propre cluster dans un répertoire privé sous `/tmp`. Il utilise un socket Unix, sans port réseau, et une copie synthétique. Exécuter avec un utilisateur ordinaire sous macOS ou Linux. Aucune base existante ni configuration de connexion requise.

```sh
# Si ces outils ont été préparés dans .chesslab sur Mac Apple Silicon
export PATH="$PWD/.chesslab/node-v24.24.0-darwin-arm64/bin:$PWD/.chesslab/postgresql-17.12-darwin-arm64/bin:$PATH"

npm ci --include=dev --ignore-scripts
npm --prefix server ci --include=dev --ignore-scripts
npm --prefix server test
npm --prefix server run test:postgres
```

Le premier verrou fournit chess.js au lecteur de sauvegardes partagé et le chiffrement des espaces locaux. Le second fournit le pilote PostgreSQL et les outils de typage. Les binaires dans `.chesslab/` ne sont pas versionnés. Le lanceur installe uniquement Node et les dépendances web si nécessaire. Voir les [preuves de migration](TESTING_STRATEGY.md#api-et-migration-sur-copie) et les [versions vérifiées](DATA_SOURCES_AND_LICENSES.md#serveur-local).

### Lancer les sondes sur une base de développement

Prévoir une base locale dédiée, un rôle de migration autorisé à créer un schéma et un rôle `chesslab_api` sans accès aux données. Adapter les noms et le répertoire du socket à l’installation. Le pilote accepte aussi `127.0.0.1`, `::1` et `localhost`. Garder les paramètres secrets hors du dépôt et des variables `VITE_*`. L’API ne crée aucun rôle et ne migre rien au démarrage.

```sh
export PGHOST=/tmp PGDATABASE=chesslab_dev PGUSER=chesslab_migrations PGPORT=5432
npm --prefix server run db:up
psql -X -v ON_ERROR_STOP=1 -c 'GRANT USAGE ON SCHEMA chesslab TO chesslab_api; GRANT SELECT ON chesslab.schema_migrations TO chesslab_api'
PGUSER=chesslab_api npm --prefix server start
```

Dans un autre terminal, vérifier `curl -i http://127.0.0.1:3000/v1/health` puis `curl -i http://127.0.0.1:3000/v1/ready`. Les deux doivent rendre 200. Si seule la seconde rend 503, vérifier l’accès à PostgreSQL, le schéma et les droits. Le port HTTP se règle avec `PORT`. Arrêter avec Ctrl+C.

### Activer les comptes en local

Utiliser une **base de développement dédiée** avec une authentification PostgreSQL configurée. Les commandes supposent les rôles existants de la section précédente, distincts et sans privilège de superutilisateur. Sur une ancienne installation, sauvegarder la base puis exécuter `db:up` avec le rôle de migration. Les migrations 002 et 003 ajoutent les comptes puis la bibliothèque, sans toucher aux données existantes. Arrêter les anciens processus API et Vite avant de relancer sur les mêmes ports.

Dans le terminal de migration, après les deux `npm ci` et avec les variables PostgreSQL de la section précédente, accorder au rôle de service les droits sur les sessions, la synchronisation et les parties, en plus de la sonde. Après une mise à niveau depuis la version 2, relancer ces commandes, sinon l’API ne peut pas lire les nouvelles tables.

```sh
npm --prefix server run db:up
psql -X -v ON_ERROR_STOP=1 <<'SQL'
GRANT USAGE ON SCHEMA chesslab TO chesslab_api;
GRANT SELECT ON chesslab.schema_migrations TO chesslab_api;
GRANT SELECT, INSERT ON chesslab.users TO chesslab_api;
GRANT SELECT, INSERT, DELETE ON chesslab.sessions TO chesslab_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON chesslab.sync_spaces, chesslab.sync_documents,
  chesslab.imports, chesslab.games TO chesslab_api;
SQL
PGUSER=chesslab_api CHESSLAB_ORIGIN=http://localhost:5173 npm --prefix server start
```

Dans un deuxième terminal à la racine, avec Node dans le chemin de recherche, démarrer le site sur cette même adresse.

```sh
CHESSLAB_API_PORT=3000 npm run dev -- --host localhost --port 5173 --strictPort
```

Ouvrir [ChessLab](http://localhost:5173/) puis [essayer les deux comptes](../README.md#comptes-et-liaison-lichess) et la [synchronisation](../README.md#retrouver-ses-parties-sur-un-autre-appareil). L’origine inclut le port, sans barre finale. Vite transmet `/v1/` à la boucle locale. Sans `CHESSLAB_ORIGIN`, seules les sondes répondent. Sans `CHESSLAB_API_PORT`, le lanceur et Vite restent autonomes. Ces options sont destinées au développement local, avec des identifiants de test. Utiliser une machine de confiance, les cookies d’un hôte sont partagés entre ses ports. Ne pas exposer Vite sur le réseau.

**Retour arrière.** Exporter d’abord les données utiles de chaque espace en JSON, puis se déconnecter. Arrêter Vite et l’API avec Ctrl+C et relancer sans ces deux variables. Le navigateur retrouve les clés invitées. Conserver la base, ses clés et les données du site pour pouvoir rouvrir les espaces chiffrés. L’ancien client ne sait pas les lire. Ne pas réintroduire le stockage durable du jeton Lichess.

**Après restauration d’une sauvegarde PostgreSQL**, renouveler l’identifiant de chaque espace avant de relancer l’API. Sinon, un appareil plus récent que la base pourrait prendre une ancienne révision pour la sienne.

```sh
psql -X -v ON_ERROR_STOP=1 -c 'UPDATE chesslab.sync_spaces SET id = gen_random_uuid()'
```

À la connexion suivante, les contenus identiques se réalignent seuls. Les autres demandent un choix au joueur.

Pour retirer le schéma vide avec le rôle de migration, exécuter `npm --prefix server run db:down`. La présence de comptes, de parties ou de lots, une version inconnue ou une dépendance imprévue bloque le retrait. Conserver la base en cas de refus. Tester sauvegarde, restauration et annulation ciblée sur une copie avant toute intervention sur des données à conserver. Réattribuer les droits nécessaires après une nouvelle installation.

## Cible après validation

1. **Préparer** trois environnements isolés et des identités distinctes. Données de test synthétiques identifiées ou corpus autorisé. Aucun export de production en développement. Figer Node, gestionnaire, moteur, réseau, migrations, manifeste de contenu et révision web.
2. **Construire une fois** sur CI propre. Vérifier verrou, dépendances, droits, tests, scripts, taille des actifs et reproduire le manifeste d'artefacts. Associer commit, empreintes et rapports. Promouvoir les mêmes artefacts en préproduction et production.
3. **Préparer la base** par migration additive. Créer une sauvegarde et restaurer dans un espace isolé. Tester le client précédent avec le nouveau schéma, mesurer les écarts de reconstruction et bloquer si une ligne est perdue.
4. **Déployer** API et consommateur compatibles, ensuite web avec fonctions nouvelles désactivées. Servir actifs versionnés en cache long, index et jetons de session hors cache partagé. Renouveler ensemble le JS et le WASM du moteur.
5. **Tester** disponibilité web, santé API et base, prise en charge d'une tâche, exercice local, retour OAuth de test autorisé, export PGN avec transposition, isolation, reprise, absence d'IA et facturation en bac à sable.
6. **Ouvrir progressivement** équipe, cohorte volontaire puis population élargie. Surveiller erreurs, p95 par opération, ancienneté de la file, cache, 429, abandons, coût par fonction et contestations. Journaliser les identifiants techniques, sans FEN privée, PGN, requête utilisateur ou secret.
7. **Revenir** en cas de perte, fuite, illégalité affichée ou comptage erroné. Couper la fonction, bloquer les travaux associés, restaurer manifeste et version précédente, conserver les écritures légitimes et réconcilier le journal avant réouverture. Aucune suppression de colonne avant expiration du délai de retour et validation de la migration.

## Objectifs initiaux à éprouver

Pilote connecté, perte maximale visée 24 h et rétablissement sous 8 h. Avant vente, viser respectivement 1 h et 4 h, sous réserve d'offre d'hébergement et exercice chronométré. Prévoir sauvegarde chiffrée hors du domaine de panne et journal de transactions compatible avec cet objectif. Exercice de restauration avant ouverture, ensuite trimestriel et après changement majeur. Contrôler un échantillon de parties, répertoires, échéances, autorisations, paiements et suppressions. Le budget de base ne garantit pas ces objectifs. Présenter l'écart de coût avant commercialisation.
