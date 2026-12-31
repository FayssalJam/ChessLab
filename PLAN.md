# ChessLab · Plan de suivi

**31 décembre 2026 · Phase 1 et étape 2.1 réalisées en local, [vérifications externes ouvertes](#1-fondations) · [Prochaine étape 2.2 — Filtres et comparaison des niveaux](#2-ouvertures)**

Sur les **49 besoins de la première version commerciale (MVP)**, 9 ont été démontrés en local, 16 sont partiellement couverts et 24 restent à développer. Leur charge varie selon le besoin.

| Repère | Où en est ChessLab ? |
|---|---|
| Disponible en local | Lanceur Mac, [échiquier au clavier et au toucher](README.md#jouer-sur-léchiquier), [variantes et export PGN](README.md#essayer-les-variantes-sans-compte), [coups légaux sans réseau](README.md#voir-tous-les-coups-même-sans-statistiques), positions personnalisées, répétitions, relance de Stockfish, [sauvegarde locale](README.md#sauvegarder-et-restaurer), [comptes facultatifs](README.md#comptes-et-liaison-lichess), [synchronisation et « Mes parties »](README.md#retrouver-ses-parties-sur-un-autre-appareil). |
| Limite à connaître | Les statistiques d’ouvertures demandent un compte Lichess lié. Comptes, synchronisation et bibliothèque demandent l’API locale. Le lanceur Mac reste en mode invité, avec une seule partie. **Sans compte, télécharger une copie JSON avant de changer de partie ou de réinitialiser le plateau.** |
| Trois prochaines étapes | [2.2 et 2.3 · Filtres et statistiques → 2.4 · Arbre, étude et bibliothèque](#2-ouvertures) |
| Deux problèmes suivis | Les statistiques peuvent compter deux fois les mêmes parties (**A4**, étape 2.2). Une ligne recréée peut retrouver son ancienne échéance (**A5**, étape 2.7). Les deux corrections sont en [phase 2](#2-ouvertures). |
| Version de référence | Étape 2.1 en local sur `feature/launcher-variantes`, à partir de `9b11041`. [Activation des comptes](docs/DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local). Aucune fusion dans `main` ni mise en ligne. |

**Pour retrouver une idée**, chercher un mot avec `⌘ F` ou `Ctrl F`. Chaque phase commence par ses étapes dans l’ordre de réalisation proposé. Le détail des besoins et des tests se déplie sous le tableau.

**Deux numérotations.** L’étape **1.2** est la deuxième étape de la phase 1. Elle traite le besoin **01.4** du [backlog](docs/BACKLOG.md), contrôlé par le [test T3](docs/TESTING_STRATEGY.md). Une étape peut faire avancer plusieurs besoins. Les compteurs du haut portent sur les besoins.

**Pour piloter la suite**

- « Avance » couvre la prochaine étape, actuellement **2.2**.
- « Avance de trois étapes » couvre actuellement **2.2, 2.3 et 2.4**, avec un contrôle après chacune.
- « Termine Ouvertures » va jusqu’à l’étape **2.9**. « Continue jusqu’à la phase 4 » s’arrête après la validation de la phase 3, avant de commencer les mondes.

## Où est prévue mon idée ?

| Je voudrais… | Première étape utile | Suite prévue |
|---|---|---|
| Sauvegarder une partie et ses variantes | [1.1 · Export PGN et 1.4 · Reprise locale](#1-fondations) | [1.7 · Retrouver la partie sur un autre appareil](#1-fondations) |
| Connecter Lichess ou Chess.com | [1.6 · Comptes séparés](#1-fondations), liaison Lichess temporaire à vérifier en réel | [7.1 · Import automatique](#7-extensions) selon les droits de chaque plateforme |
| Comparer les ouvertures par Elo, cadence ou période | [2.2 et 2.3 · Filtres et statistiques](#2-ouvertures) | [5.2 à 5.4 · Analyse des erreurs récurrentes](#5-diagnostic-et-coach) |
| Accélérer l’arbre avec une base locale | [Comparaison faite en 2.1](docs/OPENING_EXPLORER_SPEC.md#9-api-lichess-ou-base-locale) | Intégration à décider, à revoir après 2.3 |
| Annoter, importer ou réviser mon répertoire | [2.5 à 2.7 · Édition, PGN, couverture et rappels](#2-ouvertures) | [3.7 · Mémoire des compétences](#3-apprentissage) |
| Jouer contre un adversaire de mon niveau | Partie contre Stockfish déjà disponible | [2.8 · Simulateur](#2-ouvertures) qui choisit les réponses réellement jouées par un groupe |
| Comprendre le plan après l’ouverture | Scanner et plans de structure déjà disponibles | [2.9 · Sortie de théorie](#2-ouvertures), puis [3.6 · Académie](#3-apprentissage) |
| Trouver un cours, résoudre des puzzles ou recevoir un programme quotidien | [3.4 à 3.6 · Exercices et Académie](#3-apprentissage) | [3.8 · Séances de 5, 10 ou 20 minutes](#3-apprentissage) |
| Suivre mes progrès dans un tableau de bord | [3.7 et 3.8 · Maîtrise et suivi](#3-apprentissage) | [4.4 · Acquis partagés](#4-mondes), [5.4 · Progrès dans mes parties](#5-diagnostic-et-coach) |
| Voir l’identité visuelle et ma progression dans les mondes | [4.1 · Direction artistique et 4.2 · Carte interactive](#4-mondes) | [4.3 à 4.6 · Quêtes, récompenses, boss et aventure](#4-mondes) |
| Passer un test de niveau ou m’entraîner sur mes erreurs | [5.1 · Diagnostic initial](#5-diagnostic-et-coach) | [5.2 à 5.4 · Revue et exercices personnels](#5-diagnostic-et-coach) |
| Discuter avec un coach IA | [5.5 et 5.6 · Sources et dialogue](#5-diagnostic-et-coach) | [5.7 et 5.8 · Vérification du coach](#5-diagnostic-et-coach). Les alertes actuelles contre Stockfish reposent sur des règles. |
| Avoir un thème clair ou une meilleure interface mobile | [1.3 · Plateau accessible](#1-fondations), [2.4 · Arbre et liste](#2-ouvertures) | [6.1 · Deux thèmes et parcours web complets](#6-lancement-commercial), [7.6 · Application native](#7-extensions) |
| Souscrire, exporter mes données ou supprimer mon compte | [6.2 · Vie privée et 6.3 · Abonnement](#6-lancement-commercial) | Protection des données dès la [phase 1](#1-fondations) |
| Étudier de grandes parties, changer de langue, travailler en club | [7.4 · Grandes parties, 7.5 · Langues et 7.7 · Clubs](#7-extensions) | À arbitrer après les résultats du premier produit commercial |

## Calendrier et lecture des états

| Phase | Étapes | État du lot | Durée indicative | Résultat attendu |
|---|---|---|---|---|
| [0 · Conception](#0-conception) | 0.1 à 0.3 | Validée | Terminée | Audit, architecture et décisions du fondateur |
| [1 · Fondations](#1-fondations) | 1.1 à 1.8 | Réalisée en local | 4–6 semaines | Reprendre une partie et restaurer ses données sans perte |
| [2 · Ouvertures](#2-ouvertures) | 2.1 à 2.9 | En cours, 2.1 réalisée | 6–8 semaines | Comparer, préparer, simuler, puis expliquer un plan |
| [3 · Apprentissage](#3-apprentissage) | 3.1 à 3.9 | Prévue | 6–8 semaines | Tester le programme sur Vision et Tactique |
| [4 · Mondes](#4-mondes) | 4.1 à 4.7 | Prévue | 3–4 semaines | Relier cinq mondes et deux parcours avec une progression commune |
| [5 · Diagnostic et coach](#5-diagnostic-et-coach) | 5.1 à 5.8 | Prévue | 6–8 semaines | Partir d’une partie terminée et vérifier le progrès dans d’autres parties |
| [6 · Lancement commercial](#6-lancement-commercial) | 6.1 à 6.6 | Prévue | 4–6 semaines | Décider de la mise en vente après essai du parcours complet |
| [7 · Extensions](#7-extensions) | 7.1 à 7.7 | Conditionnelle | À estimer | Étendre les usages selon les résultats observés |

Les **29 à 40 semaines** couvrent l’ensemble des phases 1 à 6, premier jalon compris. Cette estimation suppose deux ingénieurs à quatre jours productifs par semaine chacun, deux jours de conception et de tests par semaine, et une équipe pédagogique distincte. La [roadmap](docs/PRODUCT_ROADMAP.md) et le [budget](docs/COSTS.md) détaillent ces hypothèses. Le calendrier reste à réévaluer à chaque démonstration.

- **Étapes** · « Réalisée » indique que la démonstration prévue a eu lieu. « Prochaine » désigne la seule étape à lancer avec « Avance ». « Prévue » et « Conditionnelle » indiquent respectivement la suite proposée et les extensions à arbitrer.
- **Démontré** signifie que le scénario indiqué fonctionne sur la branche de référence. La validation complète et la fusion sont suivies séparément.
- **Validé** sera utilisé après vérification de tous les critères du besoin, y compris les pannes et les usages à préserver. Le journal indiquera la version et les preuves.
- **Partiel** signale une base utilisable et précise le travail manquant. **Prévu** désigne un résultat encore à construire ou à vérifier.
- **P0** bloque son lot, **P1** est requis avant la sortie commerciale et **P2** appartient aux extensions. Les priorités s’appliquent dans leur phase. Une fonction P0 de phase 5 peut donc attendre la fin de la phase 4.

## 0. Conception

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **0.1** | Audit du client | Réalisée | Inventorier les cinq panneaux et reproduire les anomalies A1 à A5 sur `738127f`. | [Audit](docs/AUDIT.md) |
| **0.2** | Conception du produit | Réalisée | Décrire les parcours, le référentiel, les données, l’architecture et les contrôles dans les 20 livrables. | [Dossier](docs/README.md) |
| **0.3** | Arbitrages du fondateur | Réalisée | Valider les choix D01 à D12 et le périmètre du premier jalon. Commit `c69bd85` sur `main`. | [Décisions](docs/DECISIONS.md) |

**Entre les phases 0 et 1.** Ajout du [lanceur macOS](Lancer%20ChessLab.command) sur la branche de travail. Commit `7e9777c`, essais sur Mac Apple Silicon.

**Existant à préserver.** Ouvertures avec arbre miroir et 34 entrées, Mon répertoire, Scanner & Plan, Cours avec 33 leçons et Entraînement avec 25 exercices locaux, puzzles Lichess et jeu contre Stockfish. Le catalogue pédagogique de phase 3 demandera une relecture spécifique de ces contenus.

## 1. Fondations

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **1.1** | Variantes, transpositions, PGN et historique | Réalisée | Rejouer les deux ordres de coups, restaurer une racine FEN et compter les répétitions sur la branche active. | 01.2, 01.3, 02.1 |
| **1.2** | Fiabilité de Stockfish | Réalisée | Interrompre une analyse, écarter une suite illégale, signaler une panne et relancer sans afficher un ancien résultat. | 01.4 |
| **1.3** | Échiquier universel et accessibilité | Réalisée | Jouer les mêmes coups au clic, au glisser, au clavier et au toucher dans les deux orientations. Tester roque, promotion et lecteur d’écran. | 01.1 |
| **1.4** | Sauvegarde automatique et restauration locale | Réalisée | Rouvrir la variante au même coup et restaurer notes, répertoire et échéances. Vérifier la reprise après stockage plein ou fichier corrompu. | 02.1, 02.3 |
| **1.5** | Architecture backend et base de données | Réalisée | Relier l’API Node/TypeScript à PostgreSQL et tester une migration réversible sur une copie des données. | 02.2, 02.3, 02.4 |
| **1.6** | Comptes et authentification | Réalisée en local | Conserver l’accès invité, isoler deux comptes sur le même appareil et révoquer séparément la liaison Lichess. | 02.2 |
| **1.7** | Synchronisation et bibliothèque privée | Réalisée en local | Prévisualiser la reprise des données locales, confirmer l’import et retrouver la partie sur un second appareil sans doublon. | 02.3, 02.4 |
| **1.8** | Validation des fondations | Réalisée en local | Rejouer tout le parcours, de l’import à la restauration. Vérifier les cinq panneaux, les pannes, le changement de compte et le retour arrière. | 01.1, 01.2, 01.3, 01.4, 02.1, 02.2, 02.3, 02.4 |

**Bilan des étapes 1.7 et 1.8** · [Validation des fondations](docs/TESTING_STRATEGY.md#validation-des-fondations) · [Essayer sur deux appareils](README.md#retrouver-ses-parties-sur-un-autre-appareil)

- [x] Voir ce que contient le mode invité avant tout envoi, confirmer, retrouver la même partie sur un second appareil sans doublon et annuler la reprise.
- [x] Garder plusieurs parties privées avec leur camp et leurs variantes, invisibles pour un autre compte.
- [x] Rejouer tout le parcours sous Chromium et WebKit, avec les cinq panneaux, les pannes, le changement de compte et le retour arrière.
- [x] Corriger neuf défauts trouvés pendant la validation, dont trois pouvaient faire perdre une partie ou ses variantes.
- [ ] Vérifier Firefox, un téléphone physique, VoiceOver et deux machines distinctes.
- [ ] Faire relire le parcours par une personne indépendante.

Les « appareils » testés sont deux profils de navigateur sur la même machine. Le serveur garde les données en clair et l’indique avant l’accord. Un élément supprimé sur un seul appareil peut revenir. La suppression du compte est prévue en 6.2, à avancer si un pilote connecté commence avant.

**Bilan de l’étape 1.6** · [Essais S1](docs/TESTING_STRATEGY.md#comptes-et-liaison-lichess) · [Essayer les comptes](README.md#comptes-et-liaison-lichess)

- [x] Conserver la partie invitée, passer entre deux comptes et retrouver les cinq domaines du premier après reconnexion.
- [x] Révoquer la session ChessLab, vérifier le second onglet, le retour arrière, l’expiration et le refus d’un accès par simple nom public.
- [x] Retirer le jeton des réglages et exercer la révocation indépendante avec un fournisseur Lichess simulé.
- [x] Vérifier sans compte que le serveur Lichess réel accepte les requêtes du navigateur et refuse un code inventé.
- [ ] Confirmer l’autorisation et la révocation sur un compte Lichess de test autorisé avant le pilote connecté.

Les comptes demandent l’API locale. La clé de chaque espace chiffré dépend de la base de comptes. Les exports JSON restent en clair. Le besoin 02.2 reste partiel en attendant l’essai externe.

**Bilan de l’étape 1.5** · [Essais T2, S1 et S2](docs/TESTING_STRATEGY.md#api-et-migration-sur-copie) · [Relancer la démonstration](docs/DEPLOYMENT_GUIDE.md#api-locale-et-postgresql)

- [x] Détecter l’arrêt de PostgreSQL, répondre 503 et retrouver le service sans redémarrage de l’API.
- [x] Copier les cinq domaines d’une sauvegarde synthétique, répéter le lot sans doublon et refuser un conflit sans écrasement.
- [x] Restaurer dans une seconde base, annuler un lot sans toucher à l’autre propriétaire et retirer le schéma vide en conservant l’original.

À ce jalon, seules les sondes de santé étaient accessibles par HTTP. Les deux propriétaires testés étaient des identifiants synthétiques.

**Bilan de l’étape 1.4** · [Essais T2 et S2](docs/TESTING_STRATEGY.md#sauvegarde-et-restauration-locales) · [Retrouver sa partie](README.md#sauvegarder-et-restaurer)

- [x] Fermer puis rouvrir au même coup, avec la bonne suite au-delà du curseur, les annotations et l’orientation.
- [x] Comparer la copie JSON et le contenu local, annuler ou restaurer deux fois sans doublon. Retrouver les notes, le répertoire, les échéances, l’étude et les compteurs d’exercices.
- [x] Refuser un fichier invalide sans rien écraser et récupérer les coups en mémoire après saturation du stockage.

Démonstration sous Chromium et WebKit. Firefox reste à vérifier. La reprise vers un compte et la synchronisation ont suivi en 1.7.

**Bilan de l’étape 1.3** · [Essais T1](docs/TESTING_STRATEGY.md#échiquier-et-accessibilité) · [Essayer le plateau](README.md#jouer-sur-léchiquier)

- [x] Jouer par cases ou en notation SAN/UCI, roquer et prendre en passant dans les deux orientations.
- [x] Annuler une promotion sans changer la position, les variantes ni la progression. Choisir ensuite une sous-promotion au clavier.

Démonstration locale sous Chromium et WebKit, avec toucher simulé et lecteur d’écran virtuel. À reprendre sur téléphone physique, avec VoiceOver et sous Firefox avant validation complète.

**Bilan de l’étape 1.2** · [Essais T3](docs/TESTING_STRATEGY.md#stockfish-en-local) · [Relancer Stockfish](README.md#relancer-stockfish)

- [x] Interrompre une analyse, écarter une suite illégale et ignorer la réponse tardive, même sur la même position.
- [x] Effacer les résultats après panne, reprendre la partie coachée au bon trait et recommencer un exercice sans enregistrer d’échec.

Sur Mac, 25 tests réussis, 2 cas `todo` (A4 et A5), compilation et validation réussies. Parcours vérifiés dans WebKit avec Stockfish réel et pannes provoquées. Les autres navigateurs et le coût des relances sur téléphone restent à mesurer.

**Bilan de l’étape 1.1** · `3ff75c2` · [Journal](CHANGELOG.md) · [Contrôles du jalon](docs/TESTING_STRATEGY.md)

- [x] A1 · Rejoindre la même position par deux ordres de coups, retrouver `Bg2` dans les deux lignes, exporter puis relire.
- [x] A2 · Retrouver une ligne issue d’une FEN isolée dans l’étude, le répertoire, la révision et l’export.
- [x] A3 · Reconnaître la répétition sur la branche active. Revenir en arrière et changer de coup sans hériter de l’autre historique.

Au jalon, 14 tests ont réussi et 2 cas restent signalés en `todo`, A4 et A5. Compilation et validation des 34 ouvertures, 6 exemples et 25 exercices réussies. Safari a été essayé sur Mac, avec deux orientations et des vues de 320 et 390 px. Les appareils tactiles physiques, les autres navigateurs et Lichess connecté restent à vérifier.

<details>
<summary>Détail des 8 besoins de la phase 1 et de leurs tests</summary>

| Réf. | État | Ce que le joueur doit pouvoir vérifier | Tests |
|---|---|---|---|
| 01.1 P0 | Démontré | Clic, glisser, clavier et toucher simulé donnent la même position. Un coup interdit ou une promotion annulée laisse la partie intacte. | T1 |
| 01.2 P0 | Démontré | Bifurquer depuis un coup antérieur, conserver les deux suites, les commentaires importés et le bon trait. | T2 |
| 01.3 P0 | Démontré | Trois occurrences permettent une réclamation, cinq terminent la partie. Une FEN seule ne crée aucun passé. | T1 |
| 01.4 P0 | Démontré | Seule la position active reçoit les variantes légales. Après une panne, l’évaluation disparaît et le joueur peut relancer Stockfish. | T3 |
| 02.1 P0 | Démontré | Charger une FEN ou un PGN à la fois, conserver la position en cas d’erreur et réexporter même si les Noirs commencent. | T2 |
| 02.2 P0 | Partiel | Invité et deux comptes isolés en local. Révocation Lichess simulée, à confirmer avec le fournisseur réel. | S1 |
| 02.3 P0 | Démontré | Voir ses données avant tout envoi, les reprendre dans un compte sans doublon, puis annuler sans perdre le travail fait depuis. | S2 |
| 02.4 P0 | Démontré | Retrouver les parties privées, confirmer son camp et rouvrir le bon embranchement sur un autre appareil. | T2, S1 |

</details>

**Avant le pilote connecté.** Vérifier l’[architecture](docs/TECHNICAL_ARCHITECTURE.md), le [modèle de données](docs/DATA_MODEL.md) et les [contrôles de confidentialité](docs/SECURITY_AND_PRIVACY.md). Vérifier la révocation réelle des accès Lichess. En parallèle, organiser la relecture indépendante de la leçon témoin de l’étape 3.2.

**Sortie de phase.** Démontrer le parcours complet, de l’import à la restauration, y compris après interruption et changement de compte. Garder l’étude locale accessible sans connexion.

## 2. Ouvertures

**Ordre de travail.** Fiabiliser les données de l’[explorateur](docs/OPENING_EXPLORER_SPEC.md) avant de mesurer le [répertoire et de simuler un adversaire](docs/REPERTOIRE_ENGINE_SPEC.md). La sauvegarde des choix personnels repose sur la phase 1.

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **2.1** | Coups légaux et accès aux données | Réalisée en local | Afficher les 20 réponses à `1. e4` même sans réseau et expliquer l’état de la source ou du cache. | 03.1, 03.5 |
| **2.2** | Filtres et comparaison des niveaux | Prochaine | Indiquer les groupes, cadences et périodes comparés. Corriger le double comptage **A4**. | 03.2 |
| **2.3** | Statistiques et parties personnelles | Prévue | Comparer les mêmes chiffres dans la liste et l’arbre. Séparer fréquence, résultats observés et évaluation moteur. | 03.3 |
| **2.4** | Arbre, étude et bibliothèque | Prévue | Retrouver un embranchement après repli ou changement de vue. Rechercher une ouverture et enregistrer une position. | 03.4, 03.6 |
| **2.5** | Édition et génération du répertoire | Prévue | Préparer les deux couleurs et résoudre un conflit avec un choix personnel avant d’appliquer une suggestion. | 04.1 |
| **2.6** | Import et export du répertoire | Prévue | Prévisualiser les branches et les doublons, importer puis réexporter les notes et les variantes sans perte. | 04.2 |
| **2.7** | Couverture et révisions | Prévue | Mesurer les lacunes et le rappel par décision. Corriger **A5** en distinguant archivage et effacement. | 04.3, 04.4 |
| **2.8** | Simulateur d’ouvertures | Prévue | Jouer des réponses tirées selon les fréquences observées et différencier simulation, rappel et entraînement guidé. | 05.1, 05.2 |
| **2.9** | Sortie de théorie et validation | Prévue | Rencontrer une déviation, choisir un plan et poursuivre sur le même échiquier. Retrouver cette ligne dans le répertoire. | 05.3, 04.2 |

<details>
<summary>Détail des 13 besoins de la phase 2 et de leurs tests</summary>

| Réf. | État | Ce que le joueur doit pouvoir vérifier | Tests |
|---|---|---|---|
| 03.1 P0 | Démontré | Voir et jouer tous les coups légaux hors ligne, dont les 20 réponses à `1. e4`. Un coup non communiqué n’affiche pas zéro. | O1 |
| 03.2 P0 | Partiel | Les filtres Elo et cadence existent. Ajouter la période, indiquer les filtres réellement appliqués et corriger **A4** pour les groupes identiques ou qui se recoupent. | O2 |
| 03.3 P0 | Partiel | Distinguer fréquence, score observé et choix moteur. Afficher les mêmes effectifs et les données manquantes dans l’arbre, la liste et l’étude, y compris pour ses propres parties. | O3 |
| 03.4 P1 | Partiel | Conserver le miroir et les transpositions. Retrouver le curseur après repli, changement d’ordre et redimensionnement mobile. | O4 |
| 03.5 P0 | Démontré | Lire la date des données en cache. Distinguer indisponibilité, accès refusé et limite de requêtes. Ignorer une réponse tardive après navigation. Fournisseur simulé. | O5 |
| 03.6 P1 | Partiel | Chercher parmi les 34 ouvertures, enregistrer une position favorite et restaurer l’étude avec ses filtres, même sans nom d’ouverture. | O6 |
| 04.1 P0 | Partiel | Pour chaque couleur, ajouter une étude, proposer des variantes secondaires, voir les conflits et conserver les choix et notes personnels. | R1 |
| 04.2 P0 | Partiel | L’export du répertoire préserve A1 et A2. Reste à importer directement dans le répertoire avec aperçu des ajouts, doublons, notes et conflits. | R1 |
| 04.3 P1 | Prévu | Mesurer, à une profondeur donnée, les réponses préparées, retenues, manquantes ou inconnues et les parties déjà terminées. Le seuil actuel de 80 % guide la génération. | R2 |
| 04.4 P1 | Partiel | Le rappel par ligne existe. Partager l’échéance d’une décision transposée, conserver chaque chemin et corriger **A5** en séparant archive et suppression. | R3 |
| 05.1 P0 | Prévu | Simuler les fréquences du groupe choisi, y compris une réponse hors répertoire. Signaler quand la distribution est incomplète. | R4 |
| 05.2 P1 | Partiel | Séparer apprentissage guidé, rappel prioritaire et simulation. Enregistrer les indices reçus et les distinguer d’une réussite autonome. | R3, L2 |
| 05.3 P1 | Prévu | Après une déviation, choisir un plan, consulter une fiche relue si elle existe ou poursuivre librement depuis la même position. | R4, L2 |

</details>

**Bilan de l’étape 2.1** · [Essais O1 et O5](docs/TESTING_STRATEGY.md#coups-légaux-et-accès-aux-données) · [Essayer](README.md#voir-tous-les-coups-même-sans-statistiques)

- [x] Afficher et jouer les 20 réponses à `1. e4` sans réseau, avec les quatre promotions, sans chiffre inventé.
- [x] Distinguer un coup non communiqué, zéro partie et des statistiques absentes.
- [x] Expliquer une liaison demandée, un accès refusé, une pause imposée, une panne et une coupure, avec l’action possible. Ne rien envoyer pendant la pause, puis reprendre seul.
- [x] Dater chaque relevé, garder un ancien relevé si l’actualisation échoue et ignorer une réponse tardive.
- [ ] Voir de vraies statistiques avec un compte Lichess lié.

**À savoir.** Lichess refuse ses statistiques sans compte lié. Un invité voit donc la liste des coups, sans fréquence ni score. Les essais avec statistiques utilisent un fournisseur simulé.

**Base locale de l’explorateur · comparée en 2.1, décision du fondateur attendue.** La branche distincte `origin/feature/local-explorer-db` à `5dca3e2` contient un prototype SQLite construit à partir des exports mensuels Lichess. Il reste absent de la branche actuelle. [Comparaison avec l’API](docs/OPENING_EXPLORER_SPEC.md#9-api-lichess-ou-base-locale).

- **Proposition** · garder l’API Lichess pour 2.2 et 2.3, puis réexaminer la base une fois les filtres et les chiffres fixés.
- **Ce qui ferait changer d’avis** · vouloir montrer des statistiques aux joueurs sans compte Lichess. L’API les refuse, une base hébergée par ChessLab le permettrait.

**Sortie de phase.** Préparer une ligne, mesurer une lacune, la rencontrer en simulation, expliquer un plan, puis rouvrir le bon chemin après export et réimport.

## 3. Apprentissage

**Premier pilote.** Tester huit compétences de Vision et Tactique, avec des questions de calcul en soutien. Commencer les observations à J+7 et J+30 dès ce pilote. Le [référentiel](docs/COMPETENCY_FRAMEWORK.md) décrit déjà 100 objectifs dans 18 familles. La cible commerciale en rend 20 enseignables et mesurables.

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **3.1** | Graphe de compétences | Prévue | Charger les 100 objectifs dans l’application et vérifier les liens entre les 18 familles et les prérequis. | 06.1 |
| **3.2** | Éditeur et leçon témoin | Prévue | Créer une première leçon, la prévisualiser et mesurer le temps nécessaire à sa relecture indépendante. | 06.2, 06.3 |
| **3.3** | Publication et catalogue | Prévue | Vérifier droits, variantes et versions. Commencer les contenus du pilote et suivre la production des 20 leçons jusqu’en phase 4. | 06.3, 07.3 |
| **3.4** | Exercices et correction | Prévue | Répondre par cases, coups, variantes ou plans. Expliquer une divergence et traiter une contestation. | 07.1, 07.4 |
| **3.5** | Tests à l’aveugle | Prévue | Réserver des positions inédites et vérifier que le thème, les flèches et les aides ne révèlent pas la solution. | 07.2 |
| **3.6** | Académie interactive | Prévue | Chercher un concept, suivre la leçon, pratiquer puis reprendre sa séance. | 06.4 |
| **3.7** | Maîtrise et répétition espacée | Prévue | Séparer entraînement aidé et réussite autonome. Programmer les contrôles différés sans pénalité d’absence. | 08.1, 08.2 |
| **3.8** | Programme quotidien et tableau de bord | Prévue | Choisir une séance de 5, 10 ou 20 minutes, ajuster la priorité et consulter les preuves de progression. | 08.3, 08.4 |
| **3.9** | Pilote Vision et Tactique | Prévue | Tester les huit compétences du pilote, vérifier le parcours de bout en bout et lancer les observations à J+7 et J+30. | 07.3, 08.1, 08.4 |

<details>
<summary>Détail des 12 besoins de la phase 3 et de leurs tests</summary>

| Réf. | État | Ce que le joueur ou l’équipe doit pouvoir vérifier | Tests |
|---|---|---|---|
| 06.1 P0 | Prévu | Relier les 100 objectifs dans l’application, avec des prérequis sans cycle et sans double attribution des acquis. | L1 |
| 06.2 P0 | Prévu | Créer une leçon dans un éditeur interne, essayer ses positions et prévisualiser le brouillon sans modifier le code du client. | C1 |
| 06.3 P0 | Prévu | Vérifier les droits, les variantes et la relecture indépendante. Publier, retirer ou corriger une version en préservant la trace des essais. | C1, L3 |
| 06.4 P1 | Partiel | Faire évoluer les cours en Académie. Chercher un concept, un monde ou une ouverture, pratiquer puis revenir à la séance. | U1 |
| 07.1 P0 | Partiel | Étendre les exercices actuels aux cases, variantes, plans et finales. Accepter les solutions équivalentes validées et laisser un incident sans note. | L2 |
| 07.2 P0 | Prévu | Proposer des tests à l’aveugle, sans thème révélé, sur des familles de positions jamais vues par ce joueur. | L2 |
| 07.3 P1 | Prévu | Préparer 20 leçons et au moins 240 positions distinctes relues, à raison de 12 par objectif actif. Requalifier les exercices existants avant de les compter. | C1 |
| 07.4 P1 | Partiel | Expliquer la première divergence, le signal à reconnaître, la défense et une autre solution pertinente. Permettre de contester un verdict. | L2 |
| 08.1 P0 | Prévu | Distinguer une tentative aidée, une application autonome et une maîtrise démontrée sur deux tests indépendants à J+7 et J+30 ou après. | L3 |
| 08.2 P0 | Partiel | Étendre les rappels du répertoire aux compétences. Répartir les révisions après une absence sans pénalité ni crédit pour répétition immédiate. | R3 |
| 08.3 P1 | Prévu | Depuis l’accueil, choisir une séance de 5, 10 ou 20 minutes, comprendre les priorités, demander une alternative et adapter la suite après deux échecs. | L4 |
| 08.4 P1 | Partiel | Compléter les compteurs par thème avec un tableau de bord des preuves, effectifs, échéances et incertitudes. | L3, D3 |

</details>

**Sortie de phase.** Un joueur suit une séance, donne sa réponse avant la correction et retrouve une révision adaptée. L’équipe peut expliquer chaque changement de statut. La production des 20 leçons se poursuit jusqu’au contrôle de couverture en phase 4.

[Production des contenus](docs/CONTENT_FACTORY_SPEC.md) · [Exercices](docs/EXERCISE_ENGINE_SPEC.md) · [Programme et mémoire](docs/LEARNING_ENGINE_SPEC.md)

## 4. Mondes

**Direction artistique.** Les [repères graphiques](docs/DESIGN_SYSTEM.md) sont définis. Les palettes, décors et illustrations propres à chaque monde restent à choisir en **4.1**. Une préparation des maquettes pendant le pilote **3.9** est possible, à arbitrer. La carte interactive vient en **4.2**.

**Périmètre initial.** Vision, Tactique, Calcul, Ouvertures et Finales, deux régions par monde, deux parcours généralistes (*The Apprentice* et *The Challenger*) et une aventure personnalisable. Le [catalogue complet](docs/WORLDS_AND_GAMIFICATION.md) décrit 18 mondes et 8 parcours possibles à terme.

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **4.1** | Identité visuelle des cinq mondes | Prévue | Décliner les repères de Vision, Tactique, Calcul, Ouvertures et Finales. Comparer les maquettes en thèmes clair et sombre. | 09.1 |
| **4.2** | Carte et progression visuelle | Prévue | Explorer la carte, zoomer sur une région et repérer le chemin actif, les acquis et les révisions. Retrouver ces informations dans une liste. | 09.1 |
| **4.3** | Régions, quêtes et missions | Prévue | Parcourir deux régions par monde, choisir un embranchement et revenir de l’aide facultative au bon endroit. | 09.1 |
| **4.4** | Parcours et récompenses synchronisés | Prévue | Retrouver une compétence dans les deux parcours et le monde associé. Vérifier qu’une réussite ne donne qu’une récompense. | 09.2 |
| **4.5** | Épreuves de synthèse et boss | Prévue | Combiner deux mécanismes sans indice, consulter le bilan et retenter sur une autre famille de positions. | 09.3 |
| **4.6** | Aventure personnalisée | Prévue | Adapter « Ne plus laisser une pièce en prise » selon les réponses et reprendre au dernier objectif après une pause. | 09.4 |
| **4.7** | Validation des mondes | Prévue | Contrôler les 20 compétences actives et les 240 positions distinctes relues. Changer de parcours sans perte de progression. | 09.1, 09.2, 09.3, 09.4 |

<details>
<summary>Détail des 4 besoins de la phase 4 et de leurs tests</summary>

| Réf. | État | Ce que le joueur doit pouvoir vérifier | Tests |
|---|---|---|---|
| 09.1 P1 | Prévu | Choisir librement un monde sur la carte ou dans une liste, puis une région, une quête et une aide facultative. | U1 |
| 09.2 P0 | Prévu | Voir le même acquis dans les deux parcours, le monde et la séance. Recevoir une seule récompense, même après reconnexion. | L5 |
| 09.3 P1 | Prévu | Passer une épreuve de synthèse (« boss ») mêlant deux mécanismes, recevoir un bilan par compétence et retenter sur une autre position. | L2, L5 |
| 09.4 P1 | Prévu | Suivre « Ne plus laisser une pièce en prise », changer de chemin selon la réponse et reprendre au bon endroit. Le lien avec les parties personnelles s’enrichit en phase 5. | L4, D2 |

</details>

**Sortie de phase.** Vérifier les 20 compétences actives et les 240 positions relues. Changer de parcours pendant une mission et retrouver le même progrès sans doubler les récompenses.

## 5. Diagnostic et coach

**Dépendances.** Les parties privées, les écarts au répertoire et les essais autonomes alimentent le [diagnostic](docs/DIAGNOSTIC_ENGINE_SPEC.md). Le [coach IA](docs/AI_COACH_SPEC.md) s’appuie sur les contenus validés et les résultats vérifiables. L’analyse concerne les parties terminées et l’étude.

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **5.1** | Diagnostic initial | Prévue | Commencer avec ou sans Elo, reporter le test ou le reprendre avec un bilan partiel explicite. | 10.1 |
| **5.2** | Revue interactive d’une partie | Prévue | Confirmer son camp, retrouver une décision critique et rejouer le coup avant de voir la correction. | 10.2 |
| **5.3** | Causes possibles d’une erreur | Prévue | Confronter deux explications à un exercice ciblé. Réviser l’hypothèse si la réponse la contredit. | 10.3 |
| **5.4** | Exercices personnels et transfert | Prévue | Créer une activité à partir d’une erreur et vérifier son évolution sur des occasions comparables dans les parties suivantes. | 10.4 |
| **5.5** | Sources et outils du coach IA | Prévue | Rejouer les variantes proposées et relier chaque chiffre à une source autorisée. Signaler les données manquantes. | 11.1 |
| **5.6** | Dialogue socratique et mode analyste | Prévue | Obtenir une question avant la solution ou demander une analyse argumentée et rejoindre une activité disponible. | 11.2 |
| **5.7** | Confidentialité, coûts et pannes | Prévue | Isoler les comptes, plafonner les appels et poursuivre le programme pendant une interruption du fournisseur. | 11.3 |
| **5.8** | Validation du diagnostic et du coach | Prévue | Tester toute la chaîne depuis un PGN jusqu’au suivi différé. Vérifier les réponses et les refus sur le banc de tests IA. | 10.4, 11.1, 11.2, 11.3 |

<details>
<summary>Détail des 7 besoins de la phase 5 et de leurs tests</summary>

| Réf. | État | Ce que le joueur doit pouvoir vérifier | Tests |
|---|---|---|---|
| 10.1 P1 | Prévu | Choisir son objectif, passer ou interrompre un diagnostic adaptatif facultatif, même sans Elo. Voir les domaines qui restent à explorer. | D1 |
| 10.2 P0 | Partiel | La revue Stockfish existe. Ajouter le choix du camp, le moment critique à rejouer avant correction, les alternatives et l’écart au répertoire. | D2 |
| 10.3 P0 | Prévu | Comparer au moins deux explications d’une erreur ambiguë. Un exercice ciblé peut écarter une hypothèse et modifier la recommandation. | D2 |
| 10.4 P1 | Prévu | Créer des exercices personnels et suivre les erreurs par occasion comparable dans les parties suivantes. Séparer ces exercices des tests inédits. | D3 |
| 11.1 P0 | Prévu | Retrouver les sources d’une réponse du coach, rejouer chaque variante et vérifier les chiffres avancés. | I1 |
| 11.2 P1 | Prévu | Choisir le dialogue socratique avec une question avant la solution ou le mode analyste. Ouvrir une activité disponible depuis la réponse. | I2 |
| 11.3 P0 | Prévu | Vérifier les plafonds de coût et l’isolation des données. Continuer les révisions quand le fournisseur IA est indisponible. | I1, I2 |

</details>

**Sortie de phase.** Partir d’un PGN, rejouer une décision, tester une hypothèse, planifier une révision puis rechercher le même geste en partie. Qualifier le fournisseur et le [banc de tests IA](docs/TESTING_STRATEGY.md) avant de proposer le coach au public.

## 6. Lancement commercial

La première version commerciale cible les amateurs adultes sur le web en français. Elle prévoit un accès invité, une formule gratuite et une formule premium. Les prix et quotas restent expérimentaux. Les contrôles de confidentialité, d’accessibilité et de restauration commencent dès les premières phases.

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **6.1** | Parcours complet et accessibilité | Prévue | Tester l’accueil, la séance, le bilan et la reprise sur ordinateur et téléphone, dans les deux thèmes et au clavier. | 12.4 |
| **6.2** | Vie privée et suppression | Prévue | Exporter les données, supprimer un compte de test et confirmer qu’une restauration ne le recrée pas. | 12.1 |
| **6.3** | Offres gratuite et premium | Prévue | Simuler une souscription, un refus et une résiliation. Vérifier le retour au gratuit sans perte des acquis. | 12.2 |
| **6.4** | Résultats du pilote | Prévue | Examiner les acquisitions durables, les absences, le transfert et les coûts avec leurs effectifs et leurs limites. | 12.5 |
| **6.5** | Exploitation et retour arrière | Prévue | Vérifier les licences et le support. Chronométrer la restauration des données et le retour à la version précédente. | 12.3 |
| **6.6** | Décision de mise en vente | Prévue | Présenter les résultats et les risques restants au fondateur pour décider entre ouverture commerciale et poursuite de la bêta. | 12.1, 12.2, 12.3, 12.4, 12.5 |

<details>
<summary>Détail des 5 besoins de la phase 6 et de leurs tests</summary>

| Réf. | État | Ce que le joueur ou l’équipe doit pouvoir vérifier | Tests |
|---|---|---|---|
| 12.1 P0 | Prévu | Exporter ses données sans secret et supprimer son compte. Vérifier qu’aucune restauration ni tâche en attente ne recrée les données effacées. | S1, S2 |
| 12.2 P1 | Prévu | Voir le prix et les limites, souscrire, résilier et revenir au gratuit avec ses acquis. Tester aussi les refus, doublons et remboursements. | B1 |
| 12.3 P0 | Prévu | Contrôler les sources et licences, restaurer les données et revenir à la version précédente dans un exercice chronométré. | B2 |
| 12.4 P0 | Partiel | Parcourir l’accueil, les cinq entrées historiques et les nouvelles vues sur téléphone et ordinateur, au clavier et au toucher, en thèmes clair et sombre. | U1, U2 |
| 12.5 P1 | Prévu | Mesurer les acquisitions durables par joueur actif, les contrôles différés et le transfert. Afficher les effectifs et les absences. | D3, L5 |

</details>

**Décision de sortie.** Vérifier le parcours complet, les coûts, le support, les droits et la restauration. Si une condition critique manque, maintenir une bêta à accès limité. La mise en vente fera l’objet d’une décision distincte.

[Périmètre commercial](docs/PRODUCT_VISION.md) · [Offre](docs/BUSINESS_MODEL.md) · [Interface](docs/UX_MAP.md) · [Thèmes et accessibilité](docs/DESIGN_SYSTEM.md) · [Déploiement](docs/DEPLOYMENT_GUIDE.md)

## 7. Extensions

**Réserve P2.** Ces numéros servent à retrouver les sujets. L’ordre de lancement reste à décider selon l’usage, les résultats pédagogiques, les droits et les coûts mesurés.

| Étape | Travail | État | Résultat à montrer | Références |
|---|---|---|---|---|
| **7.1** | Connecteurs de parties | Conditionnelle | Qualifier les droits de chaque plateforme puis vérifier la synchronisation, la déduplication et la révocation. | E13 |
| **7.2** | Autres sources d’ouvertures | Conditionnelle | Qualifier les données de maîtres et leurs filtres avant de les proposer dans l’explorateur. | E13 |
| **7.3** | Nouveaux mondes et régions | Conditionnelle | Choisir une extension à partir des besoins observés et vérifier le coût de production des leçons et épreuves. | E14 |
| **7.4** | Grandes parties et outils éditoriaux | Conditionnelle | Classer les parties par concept et tester la prédiction de coups sur des annotations autorisées. | E14 |
| **7.5** | Internationalisation | Conditionnelle | Adapter une langue supplémentaire avec une relecture locale et conserver les identifiants des compétences. | E14 |
| **7.6** | Application mobile native | Conditionnelle | Retrouver une séance hors connexion et synchroniser les tentatives au retour du réseau sans double crédit. | E15 |
| **7.7** | Clubs et entraîneurs | Conditionnelle | Tester ce que chaque rôle peut consulter, les choix de partage du joueur et la sortie d’un groupe. | E15 |

<details>
<summary>Conditions des trois extensions du backlog</summary>

| Réf. | Sujet | Condition pour démarrer |
|---|---|---|
| E13 | Synchronisation automatique des parties, connecteurs externes dont Chess.com, données de maîtres | Qualifier chaque source, la révocation et les imports incrémentaux sans doublon. |
| E14 | Autres mondes, régions et langues, grandes parties commentées, prédiction de coups, outils avancés de création | Mesurer le coût éditorial et garantir les droits, la relecture locale et des épreuves indépendantes. |
| E15 | Application mobile native, reprise hors connexion, entraîneurs, clubs et usages collectifs | Tester la synchronisation après déconnexion, les rôles et la visibilité lorsque le joueur quitte un groupe. |

</details>

**Ambitions sans étape attribuée.** L’[ambition à long terme](MASTER_SPECIFICATION.md) évoque notamment 400 compétences, 800 leçons et 50 000 exercices ou davantage. Le partage de répertoires, les modes de simulation avancés, les fonctions sociales et une deuxième formule payante restent hors du MVP. Leur présence dans la vision ne fixe aucune date de réalisation.

## Comment garder ce plan à jour

Après chaque étape, vérifier le résultat annoncé et les scénarios associés. Inscrire « Réalisée » si la démonstration est concluante, sinon indiquer ce qui reste à corriger. Actualiser le résumé, l’étape « Prochaine », les besoins concernés et les compteurs. Inscrire dans le [journal](CHANGELOG.md) la date, la branche ou le commit, les contrôles réellement passés, les limites et la décision de poursuivre ou de corriger. Une fusion dans `main` et une mise en ligne sont deux événements distincts.

Pour une nouvelle idée, chercher d’abord son usage dans ce fichier et le [backlog](docs/BACKLOG.md). Si une ligne couvre déjà le besoin, reprendre son numéro et préciser ce qui manque. Si seule la vision en parle, classer l’idée **à arbitrer** avant de lui attribuer une phase. Les [décisions](docs/DECISIONS.md) et la [roadmap](docs/PRODUCT_ROADMAP.md) conservent les choix de périmètre et les dépendances.
