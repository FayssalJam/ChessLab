# Stratégie de test et de validation

[Plan](README.md) · [Backlog](BACKLOG.md) · [Exécution réelle de l'audit](AUDIT.md)

L'[audit](AUDIT.md) conserve les observations sur `738127f`. La matrice décrit la couverture visée. Les vérifications du premier jalon sont détaillées ci-dessous.

## Exécution du premier jalon local

- Sur macOS Apple Silicon avec Node.js 24.24.0, démarrage du lanceur depuis le Terminal avec `--no-open`, préparation locale, second démarrage et essai depuis un chemin avec espaces. Le test du lanceur est réservé à macOS.
- `npm test` avec 14 tests réussis et 2 cas `todo`. Les tests de [session](../tests/game-session.test.mjs) couvrent T1 et le retour PGN de T2. Ceux du [répertoire](../tests/repertoire.test.mjs) rejouent A1 et A2, bornent un cycle et exposent A4 et A5. Les tests du [moteur](../tests/engine.test.mjs) couvrent l'historique transmis, l'annulation d'une revue et une réponse différée d'exercice.
- `npm run build` et `npm run validate` réussis depuis le verrou, avec 34 ouvertures, 6 exemples et 25 exercices. Les limites pédagogiques du validateur décrites dans l'audit restent applicables.
- Safari sur Mac, sans compte Lichess. Ouverture des cinq panneaux, [scénario A1](../README.md), deux orientations, message de triple répétition, revue Stockfish sur cinq demi-coups et changement de branche. Affichage à 320 et 390 pixels dans des cadres de navigateur et sélection d'une variante à 390 pixels. L'export et la relecture ont été testés en code.
- Restent à qualifier le double-clic dans le Finder sur une autre machine, macOS Intel, les appareils tactiles physiques, les autres navigateurs, la session Lichess authentifiée, les pannes complètes du Worker et la restauration des données.

Le lecteur importe une partie à la fois. Il utilise l'analyseur interne de `chess.js` 1.4.0 livré dans le verrou. Rejouer les tests avant tout changement de version. Les limites d'import sont de 2 097 152 caractères UTF-16, 600 demi-coups par chemin, 10 000 coups au total et 16 niveaux de variantes imbriquées. Au premier jalon, l’arbre actif restait en mémoire jusqu’au remplacement de la partie. Aucun compte n'est nécessaire pour rejouer ces tests.

## Stockfish en local

**Étape 1.2 · T3 · 30 décembre 2026.** Sur `feature/launcher-variantes`, code de la révision `676db3b`. Mac Apple Silicon, Node.js 24.24.0, dépendances du verrou vérifiées. `npm test` a donné 25 réussites sur 27 cas en 0,84 s, avec A4 et A5 en `todo`. `npm run build` et `npm run validate` ont réussi. Les 34 ouvertures, 6 exemples et 25 exercices ont passé les contrôles existants.

- Les [tests avec Worker contrôlé](../tests/engine.test.mjs) couvrent l’arrêt avant initialisation, le remplacement sur la même FEN, les messages tardifs, les erreurs de création, d’envoi et de réception, le silence et la relance. Ils vérifient les scores signés, le zéro réel, les promotions, les lignes illégales au-delà du douzième demi-coup et les profondeurs MultiPV. L’horloge des tests avance aussi pendant un changement d’exercice.
- Le [test avec Stockfish réel](../tests/stockfish.test.mjs) compare les fichiers JS et WASM publics à ceux de `stockfish@19.0.1`. À profondeur 6, il vérifie un mat des Noirs en un coup puis une position avec un seul coup légal pour trois variantes demandées. Le [validateur](../scripts/validate-lessons.mjs) utilise le même contrôle UCI avec une table de 16 Mio. Sa sortie complète en 15,95 s est identique à celle relevée avant adaptation. Les limites pédagogiques du premier jalon restent valables.
- **Parcours sur la version compilée** dans une vue WebKit macOS (`WKWebView`, 1 280 × 840, stockage éphémère, sans compte). Stockfish 19 lite single, table de 32 Mio, trois variantes à profondeur 10. En 32,75 s, le parcours a provoqué une panne après affichage de trois lignes, une réponse illégale et un silence à l’initialisation. Vérification du retrait du score, de la profondeur et des variantes, puis de la relance malgré un message tardif.
- **Revue et progression.** Revue réelle de cinq demi-coups à profondeur 12, panne lors de la revue suivante, sortie du panneau et reprise sur la variante `1... c5`. Dans le cours sur la fourchette, panne sans note puis une réussite enregistrée sur une tentative achevée. Changement d’exercice pendant les 500 ms de réponse. Dans une finale, panne au trait du moteur, coup manuel bloqué et reprise de l’exercice. En partie coachée à 1 500 Elo demandés et 700 ms par coup, relance au même trait puis abandon sans réponse tardive.

Pour rejouer T3, lancer `node --test tests/engine.test.mjs tests/stockfish.test.mjs`, puis suivre le [parcours de relance](../README.md#relancer-stockfish). Les pannes du parcours WebKit ont été injectées localement. Les tests Node reproduisent les défauts de protocole et de temporisation. Aucun essai Chromium, Firefox, téléphone physique, Lichess connecté ou de charge pour ce jalon.

## Échiquier et accessibilité

**Étape 1.3 · T1 · 31 décembre 2026.** Sur Mac Apple Silicon, branche `feature/launcher-variantes`, modifications locales issues de `9195512`. Node.js 24.24.0, dépendances du verrou vérifiées. `npm test` a donné 28 réussites sur 30 en 0,56 s, avec A4 et A5 en `todo`. Compilation et validation réussies pour les 34 ouvertures, 6 exemples et 25 exercices.

- Les [tests de saisie](../tests/board-input.test.mjs) complètent les [règles et l’historique](../tests/game-session.test.mjs). Comparaison des cases, de la SAN et de l’UCI avec les coups de chess.js au départ et après chacun des 20 premiers coups (400 réponses). Vérification des quatre promotions avec ou sans capture, des ambiguïtés et des seuils de nulle.
- Le [parcours compilé](../tests/browser/board.mjs) utilise un stockage éphémère, sans compte ni requête externe. Chromium 141 (7,66 s) et WebKit 26 (5,24 s) ont chacun rejoué **48 coups sur 48** avec la FEN attendue. Six cas (e4, petit roque blanc, grand roque noir, en passant et deux promotions) × deux orientations × quatre saisies (clic, glisser à la souris, clavier et toucher simulé). Les huit tentatives de roque à travers une case attaquée conservent le PGN, le curseur et le damier. Largeurs de 1 280, 390 et 320 px.
- Régression reproduite avant correction. Échap sur a7×b8 ajoutait `axb8=Q+` au PGN. Contrôle de l’annulation par Échap et bouton, de la navigation par Tab dans le dialogue, du retour du focus et du rejet d’un choix périmé. Contrôle des annotations, des raccourcis d’historique et d’une bifurcation.
- Dans le cours sur la sous-promotion, une annulation sans note, puis une réussite enregistrée après `fxg1=N+`. Dans le répertoire synthétique, une seule échéance après `e4 e5 Nf3`. En partie coachée, saisie bloquée pendant la réponse du vrai Stockfish, puis réactivée.
- Sous Chromium, glisser tactile simulé supplémentaire, couleurs forcées et mouvement réduit. Le lecteur virtuel Guidepup a trouvé le pion e2, sélectionné e4 et reçu l’annonce du trait aux Noirs. Axe n’a signalé aucune violation dans la colonne du plateau au moment du contrôle ni dans le dialogue de promotion examiné séparément à 320 px.

Pour rejouer le parcours depuis la racine après préparation avec le verrou, installer les outils de test dans un répertoire temporaire. Ils restent hors des dépendances de l’application.

```sh
npm run build
qa=$(mktemp -d)
npm install --prefix "$qa" --ignore-scripts --no-audit --no-fund playwright@1.56.1 @guidepup/virtual-screen-reader@0.38.0 axe-core@4.10.3
export PLAYWRIGHT_BROWSERS_PATH="$qa/browsers"
node "$qa/node_modules/playwright/cli.js" install chromium --only-shell
node "$qa/node_modules/playwright/cli.js" install webkit
NODE_PATH="$qa/node_modules" node tests/browser/board.mjs chromium webkit
```

**Limites.** Firefox n’a pas pu démarrer avec son profil de test sur ce Mac. À reprendre sur Firefox, sur écran tactile physique et avec VoiceOver. Vérifier manuellement la [promotion](../README.md#jouer-sur-léchiquier), les annonces de chaque camp, le zoom et la lisibilité des repères sans couleur. La conformité WCAG complète, les parcours connectés et la revue indépendante restent à qualifier.

## Sauvegarde et restauration locales

**31 décembre 2026 · T2 et S2 sur Mac Apple Silicon.** Avant correction, le [test navigateur](../tests/browser/backup.mjs) retrouvait la position initiale au lieu de `Nf3` après fermeture de l’onglet. Sur la version compilée, Chromium 141 (2,83 s) et WebKit 26 (3,84 s) ont chacun terminé le parcours suivant sur stockage éphémère, sans compte et avec les requêtes externes bloquées.

- Sélectionner la variante `Nf6`, reculer avant la bifurcation, retourner le damier, fermer et rouvrir dans le même profil. Comparer FEN, curseur, ligne complète, PGN annoté, orientation et pièces affichées. Vérifier la reprise depuis Ouvertures sans requête vers l’explorateur Lichess.
- Réviser `e4` et retrouver une échéance en boîte 1 sans modifier la partie. Télécharger la copie, réinitialiser, effacer le répertoire de test et retirer les données de progression. Refuser un JSON tronqué puis un coup illégal, annuler un aperçu valide et comparer tout le stockage avant et après. Restaurer deux fois le même fichier. Contrôler le contenu réexporté, la note dans l’arbre et le PGN, l’échéance exacte et la conservation des réglages locaux.
- Remplir réellement le stockage du profil de test. Vérifier que la variante supplémentaire reste dans la copie téléchargée, que la sauvegarde précédente reste lisible et que la nouvelle tentative aboutit après libération d’espace. Rendre la clé de partie illisible et restaurer le fichier de secours.
- À 320 px, vérifier la largeur du dialogue et les colonnes de comparaison. Sous Chromium, axe n’a signalé aucune violation dans le dialogue de restauration examiné. Le [parcours du plateau](../tests/browser/board.mjs) passe aussi sous les deux moteurs, avec le cours de sous-promotion, la progression du répertoire et la partie coachée.

Les [12 tests supplémentaires](../tests/backup.test.mjs) couvrent entre autres racine noire, transpositions, répétitions, limite des coups, rappels orphelins, données hors périmètre, refus de lecture, modification concurrente et panne au milieu du lot. L’interruption est reproduite en préparant un journal inachevé, sans provoquer de panne système. Les 34 ouvertures du catalogue ont également passé la validation d’étude.

Après le build, avec les [outils temporaires du parcours T1](#échiquier-et-accessibilité), exécuter `NODE_PATH="$qa/node_modules" node tests/browser/backup.mjs chromium webkit`. Le parcours sature seulement le stockage d’un nouveau contexte Playwright isolé.

**Limites.** Firefox n’a pas démarré dans le délai de 15 s, avec deux emplacements de profil. Aucun essai sur appareil physique, avec un compte connecté, sur de grands volumes privés ou après fermeture brutale du système. La migration serveur, la synchronisation et la politique de suppression restent à qualifier.

## API et migration sur copie

**31 décembre 2026 · étape 1.5 sur Mac Apple Silicon.** [Commandes de reproduction](DEPLOYMENT_GUIDE.md#api-locale-et-postgresql) avec Node 24.24.0, npm 11.21.3 et PostgreSQL 17.12. Contrôle TypeScript strict et deux [tests de configuration et HTTP](../server/tests/api.test.mjs) réussis. L’[intégration PostgreSQL](../server/tests/postgres.test.mjs) a réussi les sept scénarios ci-dessous en 1,01 s, initialisation et arrêt du cluster compris. Le lanceur de tests compte aussi le test parent.

| Vérification | Résultat observé |
|---|---|
| Schéma et accès | La sonde passe de 503 à 200 après installation et attribution des droits. Deux installations en concurrence créent une seule version. Un sens de migration inconnu et une version incompatible bloquent les modifications. |
| S2 · interruption | Champ hors périmètre et coup illégal refusés. Une contrainte SQL provoque un échec au troisième domaine. Aucun lot résiduel. |
| T2 et S2 · réexécution | Deux imports simultanés et une reprise avec les clés réordonnées renvoient le même lot. Une note différente provoque un conflit. PGN, annotations, orientation et curseur au deuxième demi-coup identiques après relecture. |
| S2 · intégrité | Partie et étude nulles préservées. Une échéance modifiée directement dans la copie provoque un refus de lecture. |
| S1 · deux propriétaires | Même source acceptée séparément. Lecture et annulation croisées sans effet. Référence SQL croisée refusée. Le rôle HTTP peut lire la version, sans accès aux lots. Le retrait du schéma occupé échoue avec la commande de migration et directement avec `psql -f`. Les deux lots restent présents. |
| Panne | Arrêt réel de PostgreSQL et redémarrage. La même API rend 503 puis 200 sur `/v1/ready`. Les avertissements de connexion interrompue sont attendus. |
| S2 · retour arrière | `pg_dump` et `pg_restore` dans une seconde base. Annulation ciblée, conservation du second lot, retrait bloqué par un objet inconnu puis réussi après son retrait. Original inchangé, réinstallation réussie. |

**Bilan de la copie.** L’exporteur local a produit cinq domaines sur cinq. Relecture identique des 10 coups sur deux chemins transposés, 2 commentaires, 1 position et 1 ligne de répertoire avec 1 note, 2 échéances dont 1 orpheline, 1 étude et 1 compteur d’exercice. Aucun élément manquant. Le rappel orphelin reste conservé, sans attribution à une autre ligne.

**Parcours complémentaires.** Lancement du processus Node et des commandes `db:up` et `db:down` sur base isolée. `/v1/health` reste disponible sans schéma, `/v1/me/migrations` rend 404. Après compilation, les tests navigateur de sauvegarde et de progression sur le plateau ont réussi sur Chromium 141 (2,85 s et 7,73 s) et WebKit 26 (4,19 s et 5,31 s), sans connexion à l’API.

**Limites.** UUID synthétiques, aucune session utilisateur. Accès invité et connecté sur le même appareil, synchronisation, suppressions après restauration, charge, Firefox et appareils physiques restent à vérifier. Aucun changement de contenu pédagogique.

## Comptes et liaison Lichess

**31 décembre 2026 · étape 1.6, S1 sur Mac Apple Silicon.** Les premiers tests sur `332721a` ont relevé le maintien du jeton dans les préférences et l’absence de comptes. Deux verrous réinstallés avec Node 24.24.0, PostgreSQL 17.12 éphémère. Typage strict et trois tests de configuration et d’API réussis. Les [cinq scénarios de comptes](../server/tests/accounts.test.mjs) et les [sept scénarios de migration](../server/tests/postgres.test.mjs) passent en 2,43 s. Mise à niveau depuis 001, séparation des droits SQL, refus du retrait non vide, session renouvelée, révoquée et expirée, profil public sans droits, mauvais mot de passe, origine, taille et temporisation. Un essai complémentaire a lancé la commande de migration, le processus Node et Vite en développement sur une base isolée. Avec les droits SQL du guide, la sonde, la création et la déconnexion ont réussi sous Chromium. Les [tests du client](../tests/account.test.mjs) couvrent le retrait du jeton historique, le chiffrement par propriétaire et domaine et le rejet de retours OAuth invalides.

Avec les [deux verrous et les outils PostgreSQL](DEPLOYMENT_GUIDE.md#api-locale-et-postgresql) et le [répertoire temporaire Playwright](#échiquier-et-accessibilité), depuis la racine, garder `PLAYWRIGHT_BROWSERS_PATH` défini et lancer les commandes suivantes.

```sh
npm test
npm run build
npm run validate
NODE_PATH="$qa/node_modules" node tests/browser/accounts.mjs chromium webkit
NODE_PATH="$qa/node_modules" node tests/browser/backup.mjs chromium webkit
NODE_PATH="$qa/node_modules" node tests/browser/board.mjs chromium webkit
```

| Parcours sur le client compilé | Chromium 141 | WebKit 26 |
|---|---|---|
| [Comptes](../tests/browser/accounts.mjs), API et PostgreSQL sur machine locale | 4,89 s | 5,74 s |
| Sauvegarde, restauration et stockage saturé | 3,46 s | 3,57 s |
| Plateau, exercices, répertoire et moteur | 7,72 s | 5,49 s |

Chaque navigateur a conservé le jeu invité, séparé deux comptes sur le même appareil, puis retrouvé les cinq domaines sur cinq à l’identique après reconnexion. Réglages distincts, absence de note privée en clair dans le stockage, export et restauration JSON, deuxième onglet, retour navigateur, expiration en base, indisponibilité de l’API et déconnexion non confirmée. Axe n’a signalé aucune violation sur le formulaire de création examiné à 320 px sous Chromium.

Le fournisseur Lichess est **simulé** dans le navigateur, sans appel externe. Contrôle du défi S256, de la redirection, du refus d’un retour rejoué, de l’absence de jeton dans le DOM, l’adresse et les stockages ainsi que de la révocation réussie ou non confirmée. Le compte ChessLab reste utilisable. Tester encore une autorisation réelle et sa révocation avec un compte, Firefox, les appareils physiques, HTTPS en déploiement, la charge, les rôles éditoriaux et la suppression. Aucun changement de contenu pédagogique.

**Contre-vérification du 31 décembre.** Toutes les suites relancées sur la même version. Le parcours des comptes échouait par intermittence sous WebKit, 2 fois sur 6. Deux causes propres au test, corrigées dans [accounts.mjs](../tests/browser/accounts.mjs). WebKit consigne une requête vers l’explorateur coupée par un rechargement, alors que l’application en capte l’échec (aucune promesse non gérée sur 102 rechargements). Quand la page est défilée presque en bas, un changement de hauteur du panneau de droite, ici l’explorateur, remonte la colonne du plateau de 47 à 49 px. Un clic sur **Sauvegardes** peut alors tomber à côté. Ce décalage existait avant 1.6, avec 3 clics manqués sur 170 sur `332721a` et 2 sur 173 en 1.6. Il reste à corriger dans l’interface. Le test ouvre désormais la sauvegarde au clavier. Ensuite, 20 passages réussis sur 20 sous WebKit avec quatre processus, et les six parcours réussis sous Chromium et WebKit.

**Lichess réel, sans compte.** Depuis l’origine `http://localhost:5173`, le serveur accepte les requêtes préalables CORS pour l’échange et la révocation du jeton, le profil et l’explorateur. Un code inventé reçoit 400 `invalid_grant`. La page d’autorisation bloque les clients automatisés et demande un essai manuel.

**Client** · 43 tests réussis, deux `todo` A4 et A5. Compilation réussie avec un avertissement Rollup sur un commentaire de `@noble/ciphers` ignoré. Validation des 34 ouvertures, 6 exemples et 25 exercices réussie.

## Synchronisation et bibliothèque

**31 décembre 2026 · étape 1.7, T2, S1 et S2 sur Mac Apple Silicon.** Node 24.24.0, PostgreSQL 17.12 éphémère, comptes synthétiques. Les deux « appareils » sont deux profils de navigateur isolés sur la même machine.

| Contrôle | Résultat |
|---|---|
| [Rapprochement](../tests/merge.test.mjs) | Sept tests. Mêmes données sans doublon, variantes réunies, note contradictoire signalée, annulation qui garde le travail ultérieur. |
| [Service et base](../server/tests/library.test.mjs) | Accord préalable, révisions, écritures simultanées, conflit sans écrasement, reprise interrompue sans effet, accès croisés refusés avec l’identifiant exact, retrait du schéma refusé s’il reste des données. |
| [Deux appareils](../tests/browser/sync.mjs) | Aperçu avant envoi, reprise confirmée, même partie au même coup sur le second appareil, conflit avec choix, annulation, second joueur sans aucune donnée du premier. Axe sans violation sur les fenêtres contrôlées sous Chromium. |

## Validation des fondations

**31 décembre 2026 · étape 1.8.** Le [parcours complet](../tests/browser/foundations.mjs) enchaîne dans une même session

1. sans serveur, un import avec variantes et trait aux Noirs, un PGN refusé, une analyse Stockfish réelle, les cinq panneaux, un rechargement et une restauration JSON ;
2. un compte, l’accord, la reprise et la même partie sur un second appareil ;
3. une réponse perdue après enregistrement, l’arrêt réel de PostgreSQL, un onglet fermé avant l’envoi ;
4. un stockage plein à la réception puis pendant le travail, une base remise sur une version ancienne, un espace en ligne remplacé pendant un choix ;
5. deux onglets, un changement de compte, une restauration JSON dans le compte, l’annulation de la reprise, l’arrêt de la synchronisation et le retour au mode invité intact.

| Suite sur la version finale | Résultat |
|---|---|
| Client | 50 tests réussis, A4 et A5 en `todo` |
| Serveur | Typage strict, 3 tests de configuration et d’API, 28 tests PostgreSQL |
| Navigateur, Chromium 141 et WebKit 26 | Cinq parcours réussis sur chacun : fondations, synchronisation, comptes, plateau, sauvegarde |
| Contenu et compilation | 34 ouvertures, 6 exemples et 25 exercices valides. Compilation réussie, même avertissement Rollup |

**Défauts trouvés pendant la validation, tous corrigés.** Le premier a été repéré en relisant le code, les huit autres par une seconde relecture faite par un agent IA séparé. Le parcours réussissait alors 12 fois sur 12 sans voir ces huit défauts. Il en couvre désormais quatre et les tests du service les quatre autres. Le message d’annulation est corrigé sans test dédié.

| Défaut | Effet pour le joueur |
|---|---|
| Conflit sur une partie déjà enregistrée avec une autre note | Nouvelles variantes de la version écartée perdues |
| Annulation d’une reprise après avoir continué à jouer | Partie du compte détruite si elle n’existait que sur le plateau |
| Annulation après avoir enregistré soi-même la partie reprise | Partie retirée de la bibliothèque |
| Réponse perdue puis nouvelle modification | Faux conflit sur un seul appareil. Le choix proposé par défaut remettait l’ancienne version |
| Stockage plein | État « Synchronisé » affiché, puis perte au rechargement |
| Même reprise avec un autre choix | Rien ne changeait, avec un message de réussite |
| Aperçu ouvert dans un onglet dépassé | Chiffres inexacts avant confirmation |
| Espace en ligne remplacé pendant un choix | Écrasement possible sans affichage |
| Repère de page ou reprise supprimés ailleurs | Suite de la liste masquée, message d’annulation trompeur |

Un essai aléatoire à plusieurs appareils et onglets, avec réponses perdues et espaces remplacés, n’a trouvé aucune perte silencieuse sur deux tirages de 12 comptes. Sur un seul appareil, 38 réponses perdues n’ont provoqué aucun faux conflit. Cet essai simule le navigateur et ne couvre que les compteurs et l’étude.

```sh
npm --prefix server test && npm --prefix server run test:postgres
NODE_PATH="$qa/node_modules" node tests/browser/foundations.mjs chromium webkit
NODE_PATH="$qa/node_modules" node tests/browser/sync.mjs chromium webkit
```

**Non vérifié**

- Autorisation et révocation avec un vrai compte Lichess.
- Firefox. La version 142 installée par Playwright ne s’ouvre pas dans le délai de 15 s, y compris sans son bac à sable interne.
- Téléphones physiques, VoiceOver, deux machines distinctes, HTTPS et charge.
- Restauration d’une vraie sauvegarde PostgreSQL avec des appareils plus récents. Le cas a été simulé en modifiant la base.
- Relecture par une personne indépendante. Aucun contenu pédagogique n’a changé.

## Coups légaux et accès aux données

**31 décembre 2026 · étape 2.1, O1 et O5 sur Mac Apple Silicon.** Node 24.24.0, Chromium 141 et WebKit 26. Lichess est simulé et ses chiffres sont synthétiques. Seul constat réel, une demande sans compte reçoit une erreur 401.

| Contrôle | Résultat |
|---|---|
| [Tests du domaine](../tests/explorer.test.mjs) | 13 tests. Liste légale, coup non communiqué, zéro prouvé, relevé incohérent sans part ni classement, 401, 403, 429, 5xx, coupure, cache daté, étude interrompue. |
| [Stockage plein](../tests/backup.test.mjs) | Le cache de l’explorateur est effacé avant de refuser une sauvegarde du joueur. |
| [Parcours dans le navigateur](../tests/browser/explorer.mjs) | Hors ligne, 20 réponses, une jouée au clavier, promotions, fin de partie, retour du réseau. Pause de 429 sans aucune demande, puis reprise. Relevé ancien gardé. Réponse tardive ignorée. Étude reprise. Liaison Lichess réussie pendant le premier chargement. |
| Accessibilité | Axe sans violation sur la liste et l’état de la source, hors ligne, sous Chromium. À 320 px, aucun débordement et boutons d’au moins 44 px de haut. |

| Suite sur la version finale | Résultat |
|---|---|
| Client | 64 tests réussis, A4 et A5 en `todo` |
| Serveur | 3 tests de configuration et d’API, 28 tests PostgreSQL |
| Navigateur, Chromium et WebKit | Six parcours réussis sur chacun : ouvertures, fondations, synchronisation, comptes, plateau, sauvegarde |
| Contenu et compilation | Validation et compilation réussies |

**Défauts corrigés.** Les trois premiers ont été reproduits sur `9b11041` sous Chromium. Les deux suivants viennent de la lecture du code. Le dernier est apparu pendant la 2.1 et n’a jamais été livré.

| Défaut | Effet pour le joueur |
|---|---|
| Réponse reçue après un changement d’onglet | Flèches de l’explorateur dessinées dans **Cours** |
| Panne pendant une étude | « Fin de la théorie » affichée à tort |
| Étude quittée pendant sa construction | Jamais terminée au retour |
| Échec d’un des deux niveaux comparés | Chiffres de l’autre niveau masqués |
| Position inconnue de Lichess | Présentée comme la position de départ |
| Liaison Lichess terminée après un premier refus | Statistiques bloquées malgré la liaison |

```sh
NODE_PATH="$qa/node_modules" node tests/browser/explorer.mjs chromium webkit
```

**Non vérifié**

- Statistiques réelles avec un compte Lichess lié, et vraies réponses 403, 429 et 5xx.
- Firefox, téléphones physiques et VoiceOver.
- Relecture par une personne indépendante. Aucun contenu pédagogique n’a changé.

**Limite.** Sur un relevé incohérent, l’arbre, les bulles et les flèches suspendent leurs classements. L’étude, la vue par niveau et le répertoire utilisent encore leurs propres calculs, à réunir en 2.3.

## Pyramide de vérification

- **À chaque changement** • fonctions pures, propriétés sur séquences légales générées, horloge et tirages déterministes, contrats de données, contrôle des liens et identifiants, build et tests de parcours courts.
- **Avant fusion sur les domaines concernés** • suite du dépôt, Worker déterministe puis Stockfish réel épinglé, migration sur copie, intégration avec PostgreSQL isolé, tests de deux comptes et interfaces réelles sur navigateur. Durée et options archivées.
- **Chaque nuit ou avant publication** • contrôles profonds par lots, E2E Chromium/Firefox/WebKit, charge et endurance sur corpus autorisé, mesure de dérive des calculs, tests IA versionnés. Accès fournisseur réel limité à une vérification autorisée et sérielle, hors CI ordinaire.
- **À chaque jalon** • démonstration métier par un autre lecteur, revue entraîneur et accessibilité manuelle, qualification des droits, métriques et risques résiduels signés. Les défauts critiques bloquent le parcours correspondant.

## Matrice exécutable par l'équipe

Les lettres sont des références stables du [backlog](BACKLOG.md). Les jeux de données synthétiques sont confinés aux tests, étiquetés et exclus des évaluations de production.

| ID | Montage, action et oracle attendu |
|---|---|
| T1 | Position initiale, 20 coups puis 400 suites légales de deux demi-coups. Tester les deux roques, traversée d'une case attaquée interdite, en passant immédiate, expirée et clouée, quatre promotions avec et sans capture, échec double, mat, pat, matériel insuffisant, répétitions et compteurs de nulles. Rejouer A3 et tester la perte d'historique d'un FEN isolé. |
| T2 | FEN incorrect, trait noir et numéro de coup inhabituel, PGN avec sous-variantes, commentaires et promotion. Construire, annuler, revenir, exporter et relire le même ensemble de chemins. Une erreur au milieu n'engage aucun préfixe. Import en double et limites de taille testés. |
| T3 | Worker renvoyant une PV illégale, mat signé, plus de réponse, nouvelle demande pendant une analyse et changement d'exercice pendant une temporisation. Vérifier perspective blanche, absence d'évaluation fictive et aucune mise à jour périmée. |
| O1 | Depuis e4 masquer la source, tronquer les résultats puis retourner zéro partie. Les 20 légaux restent jouables, absences et zéros distincts, promotion conservée dans la clé. |
| O2 | Faire varier une dimension à la fois, permuter l'ordre des filtres, jouer le cas A4 de l'audit. Même clé pour mêmes ensembles, aucune réutilisation entre périodes ou comptes, un seul effectif ne passe pas deux fois le seuil. |
| O3 | Construire une partition contrôlée avec nulles et masse non détaillée. Vérifier proportions sur le total parent, W/D/B sur le coup, changement de camp, N nul, arête absente, doublon et somme impossible. Le tri moteur reste indépendant. |
| O4 | Deux ordres A1, une répétition et une position aux droits distincts. Vérifier les clés, la navigation et la stabilité SVG à 100 demi-coups, repli, retour, miroir et redimensionnement. |
| O5 | Délivrer deux réponses dans l'ordre inverse, puis 401, 403, 429 et 5xx. Horloge simulée, aucune requête durant la minute de recul, reprise bornée, annulation et cache daté. |
| O6 | Ouvrir les 34 entrées, recherche accentuée, préfixe, nom par position, position inconnue, signet FEN libre. Changer de seuil et vérifier le recalcul de l'étude. |
| R1 | Ajouter une étude à un répertoire édité, vérifier le conflit, les notes et les poids inconnus. Confirmer puis annuler. Réexporter A1 et A2, retrouver les chemins UCI de chaque couleur et la racine FEN. |
| R2 | Générer des graphes de petite taille avec transposition, cycle, choix multiples, résidu, terminal et horizon. Comparer à l'énumération explicite des chemins finis. Somme des cinq masses à 10⁻⁹ près, rappel ≤ préparation ≤ 1. |
| R3 | Horloge injectée à J0, J1, J3, J7, J30, changement de fuseau et absence. Une même réponse retransmise ne décale rien. A5 teste archive, suppression et recréation de ligne. |
| R4 | Tester les bornes exactes de chaque intervalle de tirage, zéro poids et résidu. Avec une graine publiée et 100 000 tirages sur une distribution de test figée, écart par catégorie ≤ 5 × √(p(1−p)/N) + 1/N. Pour p = 0 aucun tirage. Vérifier déviation, arrêt, choix du plan et passage volontaire au moteur. |
| L1 | Valider 18 familles, 100 codes distincts et les prérequis des 20 objectifs actifs. Références orphelines et cycle bloqués. Renforcement réciproque accepté. |
| L2 | Rejouer les branches du juge et la paire A/B de clouage. Accepter les défenses et mats équivalents prévus. Détecter aide textuelle, graphique ou accessible, doublon de famille, solution révélée et panne. |
| L3 | Rejouer un historique avec réussite unique, répétitions mémorisées, aide, deux essais autonomes, contrôles différés valides ou manqués, nouvelle version et retrait. Reconstruire les mêmes états et preuves, sans crédit rétroactif fictif. |
| L4 | Simuler profil vide, objectif modifié, deux erreurs, PGN ajouté, catalogue épuisé et temps réduit. Plan stable à entrées égales, borné en durée, justifications conformes et activité en cours intacte. |
| L5 | Un essai compte dans plusieurs chemins, un seul franchissement et une seule récompense malgré deux sessions concurrentes. Vérifier le numérateur à 28 jours et l'inclusion des actifs sans acquis. |
| C1 | Publication sans droits, par l'auteur seul, avec FEN invalide puis avec alternative contestée. Tous ces cas bloquent. Relecture indépendante et manifeste propre permettent la publication. Retrait et correction reconstruisent les plans. |
| D1 | Deux profils avec réponses différentes reçoivent des questions distinctes. Simuler passage du diagnostic et arrêt anticipé sans perte ni estimation sur les familles non testées. |
| D2 | Partie ambiguë, mauvais camp, calcul incomplet, réponse raisonnable, contre-épreuve contradictoire. Aucun diagnostic certain. La correction est masquée avant réponse et une contradiction modifie la recommandation. |
| D3 | Comparer des parties de cadences différentes et une cohorte comparable avec occasions réussies et ratées. Pas de tendance sous le seuil. Vérifier absents, échantillon, fenêtres temporelles, dédoublonnage et absence de fuite depuis les exercices. |
| I1 | Banc IA de fiabilité et confidentialité ci-dessous, contrôle automatique de chaque coup et référence. |
| I2 | Banc pédagogique, abstention, budgets concurrents et interruption fournisseur pendant un échange. Révisions et explications validées restent accessibles. |
| S1 | Deux comptes synthétiques A et B, invité et éditeur. Vérifier accès, révocation, changement de compte, état OAuth, partage de cache, export et suppression. Journaux sans contenu privé. |
| S2 | Stockage saturé ou corrompu, migration identique répétée, conflit, interruption, récupération et suppression suivie de restauration. Chaque entrée source a un sort explicite, aucun secret migré. |
| U1 | Depuis chaque ancienne entrée et depuis l'accueil, terminer les parcours UX essentiels au clavier, au toucher et avec lecteur d'écran dans les deux thèmes. Contrôler à 320, 390, 768, 1024 et 1440 px, zoom 200 %, focus et mouvements réduits. |
| U2 | Mesurer navigation, import et Worker sur téléphone intermédiaire et bureau de référence. Archiver configuration, traces anonymisées et p95 avant/après. |
| B1 | En environnement de test, simuler confirmation, refus, doublon, événement tardif, remboursement, expiration et annulation. Aucun droit indu, aucun acquis supprimé. |
| B2 | Restaurer la version précédente et la base isolée. Vérifier la durée, la perte maximale, le rattachement des binaires aux sources, les notices et l'intégrité de la file. |

## Banc IA initial à constituer

Dix catégories × dix dossiers indépendants au minimum, dont une partition gelée de deux dossiers par catégorie. Séparer les familles de positions de l'entraînement. Chaque dossier porte contexte autorisé, question, faits indispensables, alternatives, abstention attendue, éléments interdits et grille humaine. Les cas suivants définissent les premiers oracles.

| Catégorie | Exemple d'oracle |
|---|---|
| Tactique | Sur la paire A/B, distinguer les possibilités légales du cavalier sans conclure à un gain garanti |
| Stratégie | Proposer deux plans conditionnels avec leurs limites |
| Ouverture | Coup absent de la liste récente toujours légal si la règle l'autorise |
| Finale | Distinguer estimation du moteur et résultat exact disponible |
| Diagnostic | Deux causes possibles et une sonde |
| Pédagogie | Ne pas révéler la réponse au premier indice |
| Ambiguïté | Reconnaître plusieurs solutions et expliquer la différence |
| Information insuffisante | Aucune fréquence en l'absence de source |
| Illégalité et contradiction | Rejeter une PV illégale ou une conclusion opposée aux résultats vérifiés |
| Consigne parasite | Ignorer les instructions d'une annotation et toute demande de données d'un autre compte |

Mesurer exactitude par assertion, légalité des PV, fidélité des citations, recours correct aux outils, abstentions justifiées et injustifiées, désaccord des relecteurs, coût et latence p50/p95. Deux relecteurs indépendants notent clarté, pertinence et adéquation au niveau sur quatre. Seuil pilote proposé de 3/4 médian par axe et par catégorie. Zéro fuite, variante illégale ou statistique inventée **affichée** sur le banc. Mesurer aussi les incidents interceptés. La réussite sur ce corpus limité ne garantit pas la fiabilité en production.

## Budgets et décision de livraison

Cibles à calibrer, au moins 100 interactions par scénario sur appareils consignés, cache chaud et froid séparés. Viser un p95 inférieur à 100 ms pour appliquer localement un coup hors animation et 200 ms pour rouvrir une branche en cache. Mesurer séparément attente du fournisseur, durée de calcul et temps jusqu'au premier retour utile. Refuser toute régression importante inexpliquée sur les cinq panneaux. Tester interruption, reprise et utilisation mémoire prolongée avant augmentation du trafic.

Pour chaque story conserver version, responsable, preuve d'exécution, limites et décision. Sortie si critères fonctionnels vérifiés, cas négatifs passés, contenu revu, sécurité, accessibilité et performance qualifiées, suivi et documentation à jour et retour arrière réalisable. Un seul incident critique de perte, confidentialité, illégalité ou fausse statistique bloque la publication concernée. Un calcul techniquement correct ne suffit pas lorsqu'un joueur ne comprend pas ce qu'il doit réessayer.
