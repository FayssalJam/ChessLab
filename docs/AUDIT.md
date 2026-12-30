# Audit de ChessLab au 30 décembre 2026

**Base examinée** • branche `main`, révision `738127f82f723828358dadf3db095cc527fbec52`, dépôt propre au départ, 34 fichiers suivis. Périmètre limité à cette révision locale. Les lignes ci-dessous s'y rapportent. [Plan de réalisation](README.md) · [Dépendances et droits](DATA_SOURCES_AND_LICENSES.md)

**Conclusion** • Continuer sur le client actuel. Le premier investissement utile est de sécuriser la partie et ses chemins, puis la mesure des fréquences. Une erreur dans ces deux couches se propage à la révision, au diagnostic et au coach. Il n'y a pas de raison technique démontrée de sacrifier l'arbre SVG.

## État vérifié

| Contrôle | Méthode et résultat | Limite |
|---|---|---|
| Inventaire | Lecture des sources, manifeste, verrou, historique, HTML, CSS, en-tête et taille des binaires. 4 781 lignes JS et CSS dans `src`. | Taille du code sans indication de fiabilité. |
| Construction | Copie de `git archive HEAD` sous macOS arm64, Node 24.22.3, `node node_modules/vite/bin/vite.js build`. 49 modules, JS 223,61 kB et CSS 40,89 kB avant gzip. | Aucun lancement navigateur. Le WASM public de 1 845 971 octets s'ajoute au chargement du moteur. |
| Catalogue | Lecture des exports. 34 ouvertures, 33 leçons (2 méthode, 10 tactique, 13 stratégie, 8 finales), 6 exemples, 17 leçons avec exercices. 16 lignes, 2 recherches de coup et 7 parties à objectif. | 16 leçons sans exercice attaché. Les identifiants dépendent de l'ordre. |
| Validateur | `node scripts/validate-lessons.mjs`, sortie 0. Les ouvertures et exemples sont rejouables, les 25 exercices passent les contrôles du script. | Pour `line`, coups du joueur comparés à profondeur 18, tolérance 60 cp si autre choix réanalysé à 16, réponses adverses vérifiées seulement pour la légalité. Pour `best`, MultiPV informatif. Pour `play`, évaluation initiale à 20, aucune démonstration de la méthode. |
| Scanner | `scan` et `buildPlan` pour les deux couleurs sur l'ensemble dédoublonné des 65 FEN d'arrivée des ouvertures, exemples et débuts d'exercices, sans exception. | Pas de mesure de précision ni de validation humaine. |
| Cas ciblés | Expériences en mémoire décrites plus bas, sur les modules d'origine. | Aucune session utilisateur, requête Lichess authentifiée, charge concurrente, mesure mobile ou vérification juridique. |

Ni npm ni Node n'étaient dans le PATH initial. Pour reproduire le contrôle, une copie temporaire a reçu les onze archives npm nécessaires à cette plateforme, vérifiées par intégrité SHA-512 du verrou et extraites sans scripts d'installation. Le validateur a utilisé les deux fichiers **déjà distribués** sous `public/engine`, copiés à l'emplacement attendu du paquet Stockfish avec portée CommonJS. La correspondance avec le paquet npm complet reste à vérifier. Aucune installation dans le dépôt. La reproduction standard à exiger en CI est `npm ci`, `npm run build` puis `npm run validate` sur une machine propre.

## Trajet d'une action

1. [index.html](../index.html) installe le plateau, cinq panneaux et les dialogues. [main.js](../src/main.js) monte les panneaux, tient une ligne de FEN et un curseur, envoie les événements de position et d'évaluation au panneau actif.
2. [board.js](../src/board.js) utilise les destinations chess.js avec Chessground. Un coup passe par l'intercepteur d'exercice ou de partie, sinon par `App.play`. Les flèches et l'orientation sont partagées.
3. [explorer-panel.js](../src/panels/explorer-panel.js) affiche arbre, étude, niveaux ou bibliothèque. [tree-view.js](../src/tree-view.js) reconstruit le tronc, les alternatives et des aperçus de trois demi-coups, dessine en miroir et complète les données du cache en priorité près du curseur.
4. [explorer.js](../src/explorer.js) sérialise ses appels et regroupe les promesses en vol. [study.js](../src/study.js) et [repertoire.js](../src/repertoire.js) construisent deux projections en largeur avec des règles différentes. [study-view.js](../src/panels/study-view.js) copie directement dans le dictionnaire du répertoire.
5. [engine.js](../src/engine.js) gère un Worker UCI partagé, la force de jeu et MultiPV. Les évaluations sont ramenées au point de vue blanc. [analysis-panel.js](../src/panels/analysis-panel.js) revoit les demi-coups à profondeur 12 et rapproche une chute de l'indicateur logistique de motifs détectés. Rien n'enregistre ces liens comme preuves.
6. [lessons-panel.js](../src/panels/lessons-panel.js) et [training-panel.js](../src/panels/training-panel.js) réutilisent [exercise.js](../src/exercise.js). L'entraînement pondère les exercices ratés, inédits et réussis par 4, 3 et 1. Le coach actuel est une combinaison de règles et de messages. Aucun LLM.

## Registre de réemploi

La décision concerne l'élément nommé. Une ligne « remplacer » vise un mécanisme précis, sous arbitrage, tout en préservant les fonctions et les données.

| Élément | Décision | Motif et suite vérifiable |
|---|---|---|
| Vite 5.4.21, ESM, base relative, verrou npm | Conserver | Build statique fonctionnel. Qualifier versions et correctifs avant toute mise en ligne. |
| chess.js 1.4.0, conversion SAN/UCI, géométrie de `core.js` | Conserver | Base commune pour les relectures et les coups légaux. Encadrer la normalisation FEN et les erreurs. |
| Chessground 9.2.1, `Board`, promotion, flèches | Améliorer | Séparer interaction, position, mode et navigation au clavier. Garder glisser et clic. |
| `OpeningTree.layout`, SVG, miroir, aperçus | Conserver | Identité distinctive, disposition et navigation déjà livrées. Geler par scénarios visuels avant extraction. |
| `colors.js`, `style.css`, `range-slider.js`, dialogues | Améliorer | Variables sombre et seuils 700/1000/1300 px réutilisables. Couleur, survol, clic droit, glyphes et focus demandent des équivalents accessibles. |
| `App`, panneau Explorateur, étude, répertoire | Refactoriser | Extraire transactions de navigation et projections du DOM. Un seul propriétaire par opération longue. Préserver les cinq entrées. |
| `explore`, `peek`, `compare`, `candidates` | Refactoriser | Garder file, normalisation du roque via SAN, score et dédoublonnage. Séparer transport, qualité des données, classement et cache. |
| `openings.js`, `findOpening`, bibliothèque | Améliorer | Préfixe SAN utile. Ajouter position, provenance et résolution de plusieurs noms pour les transpositions. |
| `buildStudy`, `buildRepertoire` et export | Refactoriser | Partager l'expansion, séparer politique de choix et vue. Racine FEN, alternatives et édition non destructive. |
| Intervalles Leitner et rappel de ligne | Améliorer | Conserver les échéances récupérables. Ajouter le rappel par décision et la compréhension hors séquence. |
| Stockfish 19 lite single, Worker et parseur | Améliorer | Conserver calcul local. Timeout, interruption déterministe, version du réseau et contrôle des PV. |
| `scanner.js`, `structures.js`, SEE statique | Conserver | Bons générateurs de pistes. Étalonner motifs et contre-exemples avant usage diagnostique. Une attaque géométrique ne prouve pas une capture profitable. |
| Revue, parties coachées, puzzles distants | Refactoriser | Distinguer estimation, observation et interprétation. Lier chaque résultat à sa partie, son auteur et son exécution. |
| `lessons-data.js`, `ExerciseRunner`, script de validation | Améliorer | Conserver l'ensemble du catalogue et ses modes. Identifiants stables, solutions multiples, version, revue et tests à résultat bloquant. |
| PKCE et profil Lichess | Refactoriser | Garder le protocole et le choix de cadence, dissocier identité ChessLab, profil importé et connexion externe. |
| Ligne unique comme historique des variantes, `visited` global lors de l'export | Remplacer | Les expériences A1–A3 montrent la perte de contexte. Utiliser chemins persistants et détection de répétition par chemin. |
| Jeton durable dans les réglages, stockage partagé comme vérité de compte | Remplacer | L'identité externe peut changer sans changer l'espace de travail. Migration volontaire et session isolée avant synchronisation. |
| Jugements « à punir », « réflexe acquis », maîtrise issue du seul niveau de boîte Leitner | Remplacer | Ils dépassent les preuves disponibles. Montrer la population, le nombre d'essais et la nature de la validation. |

## Expériences reproductibles et défauts prioritaires

**A1 · Suite transposée tronquée, reproduit.** Dans `rep.w`, alimenter `mine` pour les Blancs et `replies` pour les Noirs par `posKey` avec les deux chemins ci-dessous. Jouer chaque SAN via chess.js pour dériver le FEN avant coup et l'UCI. Lire `linesOf('w')` et `toPgn('w')`.

| Chemin saisi | Fin de FEN avant Bg2 | Résultat dans l'export |
|---|---|---|
| `1. Nf3 d5 2. g3 Nf6 3. Bg2` | `w KQkq - 1 3` | Bg2 conservé |
| `1. Nf3 Nf6 2. g3 d5 3. Bg2` | `w KQkq - 0 3` | Variante arrêtée à d5 |

Les quatre premiers champs coïncident. Le `visited` partagé de `treeOf` (lignes 88–106) clôt également le second chemin légitime. Conséquence sur les exercices, l'export et les lignes comptées. Priorité P0.

**A2 · Fragment inaccessible, reproduit.** Après remise à zéro dans une copie, `setMine` enregistre Bg2 sur cette position isolée. `treeOf('w', fen)` renvoie une racine, `treeOf('w')` zéro. Le panneau, `linesOf` et `toPgn` repartent du début. L'étude refuse une racine FEN distincte dans `openHere`. Priorité P0.

**A3 · Historique perdu, reproduit au niveau règles.** Rejouer `1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8`. `isThreefoldRepetition()` donne vrai sur l'instance complète et faux après reconstruction depuis le seul FEN final, comme dans `main.js` lignes 38–51 et 105–109. Par ailleurs, changer de coup après retour tronque la ligne et `load` interrompt une suite invalide sans signaler son index. Priorité P0.

**A4 · Effectif doublé, reproduit hors réseau.** Test de frontière purement synthétique. Fixer `myRange = targetRange = [3,4]` et `minGames = 30`, retourner au double de test une seule ligne e4 de poids 20, position de même poids. Un seul appel est effectué. `compare(START_FEN).best` après résolution annonce 40 et qualifie e4. `explorer.js` lignes 125–150 additionne les cohortes. Ces poids ne décrivent aucune population réelle. Priorité P0.

**A5 · Mémoire orpheline, reproduit.** Après une mise à jour positive de `srsUpdate` puis `clearRep('w')`, `srsGet` retrouve la boîte 1. Une ligne recréée réutilise l'ancienne histoire sans choix explicite. Prévoir archivage et effacement distincts.

## Écarts observés en lecture

| Risque | Preuve | Effet et action |
|---|---|---|
| Fausse fréquence | `study-view.js:254–279` injecte `share: 1` pour le préfixe et remplace `mine`. `repertoire-panel.js` le décrit en part des parties. | Une ligne choisie peut paraître universelle. Marquer l'origine, invalider ces poids historiques et prévisualiser le conflit. |
| Couverture surestimée | `study.js:68–77` somme locale, seuil 4 %, six réponses au plus. `repertoire.js:42–80` arrête au budget. `pickLine` privilégie les échéances. | L'objectif de 80 % n'est pas une couverture réalisée en profondeur. Le rappel ne simule pas la population. |
| Sélection ambiguë | `explorer.js:56–104,138–183` limite à 15, ignore les SAN non reconnus, affecte zéro à certaines parts absentes, classe par deux formules. `explorer-panel.js` affiche six bulles et grossit l'anneau de bibliothèque par trois. | Documenter la troncature, le résidu et les dénominateurs. Une fréquence d'arrivée n'identifie pas l'ordre des coups. |
| Cache et concurrence | 2 500 entrées sans date limite, file 260 ms, nouvelle tentative après 61 s. Compte et puzzles ont des transports distincts. `StudyView.key` omet `minGames`. | Expiration, annulation et temporisation communes. Invalider les vues dérivées si un seuil change. |
| Revue trompeuse | `analysis-panel.js:103–154` assimile résultat moteur absent à 0, niveaux de chute 0,1/0,2/0,3. L'état de revue survit au changement de ligne. | Marquer incomplet et invalider les résultats obsolètes. Les motifs concomitants restent des hypothèses. |
| Évaluation pédagogique | `exercise.js` ne distingue pas un indice demandé d'une réponse autonome, accepte 80 cp dans `best`. `training-panel.js` conclut au réflexe sous dix secondes. | Le validateur et l'exécution n'ont pas la même politique. Journaliser assistance, premier essai, contexte et politique versionnée. |
| Persistance fragile | `settings.js` masque des échecs d'écriture. `main.js:213` réinjecte le jeton dans le dialogue. Plusieurs vues composent du HTML avec des données externes. | Signaler les échecs, retirer la persistance du secret et traiter les valeurs comme texte. Aucun test d'intrusion réalisé. |
| Livraison | Ni CI, ni tests applicatifs, ni manifeste de provenance complet, ni fichier de licence racine. | Automatiser les scénarios A1–A5, conserver les sources correspondantes, contrôler les droits avant livraison. |

## Carte des écarts

| Pilier | Fonction utilisable | Pièce manquante pour démontrer la vision | Lot |
|---|---|---|---|
| Explore | Arbre, niveaux, bibliothèque, étude | Chemins persistants, filtres fiables, tous les légaux, mesure d'incertitude | E01–E03 |
| Learn | Leçons et exemples en HTML | Graphe, étapes versionnées, contre-exemples, recherche et publication | E06–E07 |
| Train | Exercices, rappels, partie moteur | Adversaire représentatif, espacement par décision, séance expliquée | E04–E05, E08 |
| Analyze | Collage PGN, revue, scanner et plans | Historique privé, opportunités, test d'hypothèses et exercice personnel | E02, E10 |
| Master | Compteurs par thème et ligne | Preuves inédites différées, transfert, chemins synchronisés | E08–E10 |
| Coach et activité commerciale | Messages déterministes et OAuth Lichess | Coach vérifiable, confidentialité, droits payants, coûts et support | E11–E12 |

Aucune base serveur, migration SQL, identité ChessLab, bibliothèque de parties personnelles persistée, offre payante ou application native identifiée. [Dictionnaire du stockage et trajectoire de migration](DATA_MODEL.md).
