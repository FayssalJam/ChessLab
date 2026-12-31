# Journal des évolutions

## 31 décembre 2026 · Étape 2.1 · Coups légaux et accès aux données

- Sur `feature/launcher-variantes`, modifications locales à partir de `9b11041`. [Liste de tous les coups légaux](README.md#voir-tous-les-coups-même-sans-statistiques) jouable sans réseau, dont les 20 réponses à `1. e4`. Un coup non communiqué par Lichess ne vaut plus zéro.
- Une ligne en tête d’**Ouvertures** date les chiffres ou explique leur absence, avec l’action possible. Aucune demande pendant une pause imposée, reprise automatique ensuite. Cache daté, réduit à 1 200 positions et effacé en premier quand la sauvegarde du joueur manque de place.
- Cinq défauts antérieurs corrigés, dont des flèches dessinées dans un autre onglet et une fausse « fin de la théorie » pendant une panne. [Détail](docs/TESTING_STRATEGY.md#coups-légaux-et-accès-aux-données).
- Client, 64 tests réussis, A4 et A5 en `todo`. Serveur, 3 tests d’API et 28 tests PostgreSQL. Six parcours réussis sous Chromium et WebKit. Compilation et validation réussies.
- Lichess simulé dans les essais. Sans compte lié, Lichess ne donne aucune statistique. Non vérifiés, statistiques réelles, Firefox, téléphones physiques, VoiceOver et relecture indépendante.
- [Comparaison de l’API et de la base locale](docs/OPENING_EXPLORER_SPEC.md#9-api-lichess-ou-base-locale), décision du fondateur attendue. [Suite 2.2](PLAN.md#2-ouvertures), filtres et comparaison des niveaux.

## 31 décembre 2026 · Étapes 1.7 et 1.8 · Synchronisation, bibliothèque et validation des fondations

- Sur `feature/launcher-variantes`, modifications locales à partir de `332721a`, avec celles de la 1.6. [Synchronisation facultative et « Mes parties »](README.md#retrouver-ses-parties-sur-un-autre-appareil). Aperçu dans le navigateur avant tout envoi, reprise sans doublon et annulable, choix explicite en cas de conflit. Migration 003, à compléter par de [nouveaux droits SQL](docs/DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local).
- [Parcours de validation](docs/TESTING_STRATEGY.md#validation-des-fondations) de l’import à la restauration, avec pannes, stockage plein, deux onglets, changement de compte et retour arrière. Neuf défauts trouvés et corrigés, dont trois pouvaient faire perdre une partie ou ses variantes.
- Client, 50 tests réussis, A4 et A5 en `todo`. Serveur, typage strict, 3 tests d’API et 28 tests PostgreSQL. Cinq parcours réussis sous Chromium et WebKit. Compilation et validation des 34 ouvertures, 6 exemples et 25 exercices réussies.
- Contenu enregistré en clair sur le serveur, annoncé avant l’accord. Pas encore de suppression de compte ni de quota. [Limites](docs/DATA_MODEL.md#synchronisation-et-bibliothèque-en-17).
- Non vérifiés, Lichess avec un vrai compte, Firefox, téléphones physiques, VoiceOver et relecture par une personne indépendante. Aucune mise en ligne. [Suite 2.1](PLAN.md#2-ouvertures), coups légaux et accès aux données.

## 31 décembre 2026 · Étape 1.6 · Comptes et authentification

- Sur `feature/launcher-variantes`, modifications locales à partir de `332721a`. [Compte ChessLab facultatif](README.md#comptes-et-liaison-lichess), session révocable, espaces chiffrés par compte et reprise des clés invitées sans import. [Activation de l’API et retour arrière](docs/DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local). Conserver la base et les données du navigateur.
- Lichess reste accessible aux invités. Jeton en mémoire dans l’onglet, retrait de l’ancien secret des préférences accessibles, révocation distincte. [S1](docs/TESTING_STRATEGY.md#comptes-et-liaison-lichess) avec deux comptes ChessLab synthétiques, changement d’onglet et de compte, expiration et pannes sous Chromium et WebKit. Fournisseur OAuth simulé, essai réel à faire avant le pilote.
- Typage strict, 3 tests de configuration et d’API, 12 scénarios PostgreSQL réussis. Client, 43 tests réussis, A4 et A5 en `todo`. Compilation avec avertissement de commentaire Rollup. Validation des 34 ouvertures, 6 exemples et 25 exercices, sauvegarde et parcours de progression réussis. Firefox et appareils physiques non testés.
- Contre-vérification. Parcours des comptes instable sous WebKit, 2 échecs sur 6, corrigé côté test puis 20 passages réussis sur 20. Message des puzzles aligné sur **Compte → Lier Lichess**. Reste un décalage de la colonne du plateau en bas de page, antérieur à 1.6. [Détail](docs/TESTING_STRATEGY.md#comptes-et-liaison-lichess).
- Aucune mise en ligne. [Suite 1.7](PLAN.md#1-fondations), reprise consentie et synchronisation de la bibliothèque privée.

## 31 décembre 2026 · Étape 1.5 · Architecture backend et base de données

- Sur `feature/launcher-variantes`, modifications locales à partir de `15322bc`. [API Node/TypeScript et PostgreSQL](docs/DEPLOYMENT_GUIDE.md#api-locale-et-postgresql) facultative, avec verrou npm séparé. Seules les sondes de santé sont accessibles. Aucun envoi depuis le navigateur.
- [Contrôles T2, S1 et S2](docs/TESTING_STRATEGY.md#api-et-migration-sur-copie) réussis sur Mac. Typage strict, 2 tests de configuration et HTTP, 7 scénarios PostgreSQL 17.12. Migration des 5 domaines synthétiques sans perte, répétition sans doublon, conflit et interruption sans écrasement, panne réelle, restauration isolée et annulation ciblée.
- Client inchangé. 40 tests réussis, A4 et A5 en `todo`. Compilation et validation des 34 ouvertures, 6 exemples et 25 exercices réussies. Parcours de sauvegarde et de progression vérifiés sous Chromium et WebKit. Firefox, appareils physiques et comptes réels non testés.
- [Retour arrière](docs/PRODUCT_ROADMAP.md) par arrêt de l’API, retrait du schéma seulement à vide. Les propriétaires synthétiques ne démontrent pas l’authentification. Poursuivre avec [1.6, comptes et authentification](PLAN.md#1-fondations).

## 31 décembre 2026 · Étape 1.4 · Sauvegarde automatique et restauration locale

- Sur `feature/launcher-variantes`, modifications locales à partir de `8d2cae5`. [Reprise de la partie](README.md#sauvegarder-et-restaurer) au même coup et dans la même variante. Copie JSON avec aperçu, comparaison, annulation et restauration des données de travail. Réglages, connexion Lichess et cache exclus.
- [Contrôles T2 et S2](docs/TESTING_STRATEGY.md#sauvegarde-et-restauration-locales) sur Mac. 40 tests réussis, A4 et A5 en `todo`. Compilation et validation réussies pour les 34 ouvertures, 6 exemples et 25 exercices. Chromium et WebKit ont couvert la fermeture, les notes, les échéances, deux restaurations identiques, le quota réel, la copie de secours, les données corrompues et le parcours du plateau.
- Une partie locale à la fois, sans fusion ni synchronisation. Firefox bloqué au démarrage. Appareils physiques, session connectée et migration vers un compte non testés. [Limites et retour arrière](docs/PRODUCT_ROADMAP.md). Poursuivre avec [1.5, architecture backend et base de données](PLAN.md#1-fondations).

## 31 décembre 2026 · Étape 1.3 · Échiquier universel et accessibilité

- Sur `feature/launcher-variantes`, modifications locales à partir de `9195512`. [Plateau au clavier, au clic et au toucher](README.md#jouer-sur-léchiquier), saisie SAN/UCI et annonces du coup, du trait et de la fin de partie. Annuler la promotion conserve la position et la progression.
- [Contrôles T1](docs/TESTING_STRATEGY.md#échiquier-et-accessibilité) sur Mac. 28 tests réussis, A4 et A5 en `todo`. Compilation et validation réussies pour les 34 ouvertures, 6 exemples et 25 exercices. Chromium et WebKit ont chacun rejoué 48 coups sur 48 dans les deux orientations. Contrôle du cours de sous-promotion, de la révision du répertoire et de la partie coachée.
- Toucher simulé et lecteur virtuel. Firefox bloqué au démarrage. Téléphone physique, VoiceOver et revue indépendante restent à vérifier. [Retour arrière et limites](docs/PRODUCT_ROADMAP.md). Prochaine étape proposée, [1.4, sauvegarde et restauration locales](PLAN.md#1-fondations).

## 30 décembre 2026 · Étape 1.2 · Fiabilité de Stockfish

- Sur `feature/launcher-variantes`, révision `676db3b`. Annulation dès le démarrage, contrôle intégral des variantes et du coup final, délais de réponse et [relance sans ancien score](README.md#relancer-stockfish). Une panne d’exercice ne modifie pas la progression.
- Le validateur et le navigateur partagent le contrôle UCI. La table de 16 Mio du validateur conserve les résultats précédents. Stockfish 19.0.1 et les formats locaux restent inchangés.
- [Contrôles T3](docs/TESTING_STRATEGY.md#stockfish-en-local) sur Mac. 25 tests réussis, A4 et A5 en `todo`, compilation et validation réussies pour les 34 ouvertures, 6 exemples et 25 exercices. WebKit a couvert l’analyse, la revue, les exercices et la partie coachée avec pannes provoquées. Autres navigateurs, téléphone physique et session Lichess connectée non testés.
- [Retour arrière et limites](docs/PRODUCT_ROADMAP.md). Poursuivre avec [1.3, échiquier et accessibilité](PLAN.md#1-fondations).

## 30 décembre 2026 · Suivi des fonctionnalités

- Ajout de [PLAN.md](PLAN.md) sur `feature/launcher-variantes` avec recherche par besoin, état des 49 récits du MVP, prochaines démonstrations et trois extensions conditionnelles.
- Contrôle de la correspondance des identifiants, priorités et scénarios avec le backlog. Le périmètre validé et le code de l’application restent inchangés.
- Découpage des phases 0 à 7 en 57 étapes de suivi. L’index renvoie aux étapes et les tableaux détaillent les résultats à démontrer. La prochaine étape proposée est [1.2, fiabilité de Stockfish](PLAN.md#1-fondations).

## 30 décembre 2026 · Premier jalon de phase 1

- Navigation dans plusieurs variantes, import et export PGN avec commentaires, annotations et départ depuis une FEN. Les erreurs de saisie laissent la partie précédente intacte.
- Conservation des suites transposées et sélection des racines isolées du répertoire, y compris pour les études et les révisions.
- Détection des répétitions sur la branche active, transmission du chemin à Stockfish, annulation des revues et des réponses différées obsolètes. Ajustement de l'affichage des pièces et des boutons sous Safari.
- [Bilan de l'itération](docs/PRODUCT_ROADMAP.md) et [vérifications réalisées](docs/TESTING_STRATEGY.md). Les défauts A4 et A5 restent ouverts.

## 30 décembre 2026 · Lanceur macOS

- Démarrage par double-clic avec Node.js local si nécessaire, vérification de l'archive, installation depuis le verrou et ouverture du navigateur sur localhost.
- Test du premier lancement sur Mac Apple Silicon, du second lancement et des changements du verrou. Compilation et validation npm réussies.

## 30 décembre 2026 · Phase 0 validée par le fondateur

- Conservation intégrale du [document fondateur](MASTER_SPECIFICATION.md).
- [Plan de réalisation](docs/README.md) avec audit de la révision `738127f`, registre des décisions, spécifications, hypothèses de coût, backlog et stratégie de validation.
- Ajout des [consignes de contribution](AGENTS.md) et d'un point d'entrée depuis le README. Clarification des licences déclarées dans la présentation du projet.
- Aucun changement des sources applicatives, dépendances, contenus exécutés, données utilisateur ou binaires. Les anomalies de l'audit restent à traiter après validation.
