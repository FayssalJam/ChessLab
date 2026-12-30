# Journal des évolutions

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
