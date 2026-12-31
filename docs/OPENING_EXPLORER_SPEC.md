# Opening Explorer • de la position au plan de jeu

[Plan](README.md) · [Constats A1–A5](AUDIT.md) · [Répertoire et simulation](REPERTOIRE_ENGINE_SPEC.md)

## 1. Contrat utilisateur

Ouvrir l'explorateur directement, jouer depuis le début, un FEN valide, une occurrence PGN, une ouverture ou une décision de répertoire. Revenir au dernier embranchement sans perdre la ligne quittée. L'utilisateur doit toujours pouvoir expliquer d'où vient une suggestion et si sa propre préparation la couvre.

| Question | Autorité | Présentation |
|---|---|---|
| Que puis-je jouer ? | Générateur de coups légaux avec position complète | Liste exhaustive SAN, destination et promotion, utilisable hors réseau |
| Que rencontre ce groupe ? | Instantané de parties observées | Nombre, part, résultats, cohorte, période et fraîcheur |
| Que propose l'analyse ? | Stockfish identifié, PV relue | Ordre MultiPV, profondeur, score blanc en pions ou mat et limites |
| Qu'ai-je préparé ? | Révision personnelle du répertoire | Principal, secondaire, état de rappel, plan, prochain contrôle |
| Que travailler ? | Règles de priorité, observations et liens pédagogiques | Motif précis, coût en minutes, action réversible |

Le tableau se construit par **jointure gauche depuis tous les coups légaux**. Une source ne réduit jamais la mobilité du plateau. Les coups fournis sont rejoués, le roque est reconverti depuis le SAN si nécessaire. Une promotion figure quatre fois avec son suffixe. Si un coup source est illisible ou en double, le marquer en anomalie, conserver le dénominateur, suspendre toute inférence exigeant une distribution complète.

## 2. Parcours de référence

1. Depuis le départ, jouer `1. e4`. La vue donne le trait aux Noirs et les 20 coups légaux, dont `e5`, `c5`, `e6`, `c6` et `d5`. Avant réponse du fournisseur, seule la légalité est connue. Pas de pourcentages prédéfinis.
2. Choisir la source, une ou plusieurs tranches réellement disponibles, une cadence et la période. Afficher la requête effective et le nombre de parties au nœud. Comparer à une autre cohorte en miroir, deux colonnes sur petit écran ou bascule A/B. Garder la même position.
3. Développer `1... c5`, enregistrer une réponse, revenir à `1. e4` et choisir `1... e5`. Les deux branches restent ouvertes indépendamment. Cliquer sur un ancêtre déplace le curseur. L'édition d'une partie importée crée une variante d'étude.
4. Épingler une position, ajouter une branche entière après aperçu, choisir le camp et le statut du coup. Préserver les notes. Si une transposition aboutit à un choix différent, offrir un choix commun ou une exception de chemin explicite.
5. S'entraîner ici, en rappel ou en simulation disponible. À la sortie de théorie, demander un plan. Toute recommandation de structure donne accès au concept et à un exercice revu. Retour au même curseur, aux mêmes filtres et au même état de repli.

## 3. Modèle de navigation

- **Session de partie** = variante, FEN racine complet, arbre d'occurrences et curseur. Chaque occurrence possède un parent, un coup entrant, une FEN résultante, un ordre entre frères et des annotations. Un aller-retour ne réécrit pas le chemin précédent. Annuler l'édition et naviguer sont deux opérations distinctes.
- **Position canonique pour les ouvertures** = standard + version de normalisation + placement, trait, droits de roque normalisés et case en passant si une prise est légale. Ne pas fusionner deux états qui permettent des coups différents. Sauvegarder le FEN original, les compteurs et le chemin séparément. Éprouver le cas du pion cloué qui ne peut prendre en passant.
- **Arête** = (position, UCI complet) → position suivante. Partager faits et statistiques entre occurrences, garder par chemin le nom issu de la séquence, les notes et les exceptions de répertoire. Le cache d'analyse inclut aussi l'histoire pertinente pour les nulles.
- **Répétition** = revisite dans les ancêtres du chemin actif. Afficher un lien de retour, borner l'expansion automatique, permettre de continuer manuellement si les règles du mode le permettent. Distinguer nulle réclamable et fin automatique. Un FEN isolé ne reconstitue pas les répétitions antérieures.
- **Chargement** = montrer d'abord le tronc, puis frères du curseur, puis aperçus visibles. Une expansion volontaire prime sur tout préchargement. Pliage, navigation et comparaison conservent des clés d'occurrence indépendantes du rendu. Recycler les lignes hors écran sur un arbre dense. Tester un chemin de 100 demi-coups, un embranchement large et le retour arrière.
- **Nomenclature** = correspondance précise du chemin si possible, ensuite position connue, ensuite dernier préfixe avec mention « suite de ». Sans correspondance, « position sans nom identifié ». Ne pas étiqueter une position inconnue comme départ. Montrer ECO et origine uniquement s'ils sont établis.

## 4. Données et filtres

D'après le [schéma Lichess de la route /lichess](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/lichess.yaml), l'agrégat porte sur des parties classées et déclare OAuth2. Les groupes commencent à 0, 1000, 1200, 1400, 1600, 1800, 2000, 2200 et 2500. La borne suivante est exclue, le dernier groupe est ouvert. L'API prévoit `since` et `until` au mois, ainsi que `play` pour contextualiser le nom. Le dépôt utilise actuellement le FEN seul et demande les 15 coups les plus fréquents.

| Capacité | Lichess classé, MVP | Parties du compte, MVP | Maîtres ou autres sources, extension |
|---|---|---|---|
| Population | Groupes publiés, sans assimiler à l'Elo d'un camp ni à celui de Chess.com | Comptes et camps explicitement associés | Définition du fournisseur à qualifier |
| Cadence et période | Codes supportés par l'adaptateur, mois inclusifs | Tags fiables, inconnus isolés | Masquer les filtres non disponibles |
| Blancs et Noirs | Perspective du score et camp du répertoire, aucun filtrage individuel implicite | Camp joué, adversaire et période si disponibles et autorisés | Selon contrat |
| Classé ou libre | Classé, sans bascule artificielle | Filtre seulement si l'attribut existe | Selon couverture documentée |
| Répertoire | Projection locale des décisions préparées | Même projection, écarts réellement joués | Indépendant de la source |

Suggérer la tranche uniquement à partir d'une cote de même source et cadence, sinon laisser le choix. Refuser un ensemble vide ou une plage inversée. Pour des groupes recouvrants, afficher l'intersection signalée et les deux mesures séparées. Toute comparaison de cohortes distinctes doit documenter son unité. Interdire d'additionner leurs effectifs pour franchir un seuil.

## 5. Contrat statistique

Pour une position p et un contexte c, **N** est le total blanc + nul + noir annoncé à la position. Pour un coup m, **n** est le même total sur l'arête sortante. Toujours vérifier la cohérence des compteurs et de l'unité avant calcul.

| Indicateur | Définition | Affichage si insuffisant |
|---|---|---|
| Fréquence locale | n / N si N > 0 et arête renseignée | « Non communiqué » si omis, zéro uniquement si attesté, « aucune partie » si N = 0 |
| Résultats du coup | Wm / n, Dm / n, Bm / n | Indisponibles si n = 0 |
| Performance descriptive du camp | (victoires du camp + 0,5 × Dm) / n | Ni classement de performance ni prévision personnelle |
| Masse non détaillée | (N − somme des n distincts valides) / N si partition compatible | Indéterminée si unités incompatibles. Somme supérieure à N → erreur et suspension du tirage |
| Tendance | Différence en points de part entre deux périodes complètes de même durée, autres filtres identiques | Indisponible si un des deux relevés manque ou change de définition |
| Présence d'une position | Occurrences selon la définition de source / population de départ comparable | Distinguer chemins et transpositions. Aucun anneau surdimensionné. Ne pas additionner des cartes qui se recouvrent. |

Pour le corpus personnel, unité proposée = une partie distincte avec une continuation, première visite de la position avec coup observé. Distinguer les parties arrêtées au nœud et les résultats inconnus. Si les résultats manquent, donner un dénominateur de fréquence et un second pour W/D/B. Ne jamais utiliser un effectif de la position enfant comme effectif de l'arête.

**Confiance.** Afficher n et N exacts, date, sélection et niveau de complétude. Marquer provisoirement les coups avec moins de 30 observations comme peu documentés. Pour la fréquence, si l'unité et l'approximation binomiale sont justifiables, utiliser l'intervalle de Wilson avec p = n/N et z = 1,96, bornes `(p + z²/(2N) ± z·√(p(1−p)/N + z²/(4N²))) / (1 + z²/N)`. Sinon limiter la restitution à des effectifs descriptifs. Les joueurs récurrents, la sélection des parties et l'évolution des cohortes limitent l'interprétation. Ne pas appliquer cet intervalle au score avec nulles pondérées.

**Classement.** Trois tris nommés « fréquence », « score observé » et « analyse moteur ». Le lissage actuel avec 25 parties équivalentes de moyenne 0,5 peut rester une option clairement décrite. Présenter le brut à côté. Séparer la suggestion pratique multi-critères du moteur. Une faible réussite déclenche « à examiner », jamais un verdict tactique. Une proposition de punition exige une réfutation vérifiée et une explication.

## 6. Transport, cache et états de vue

Réponse logique par position avec `positionKey, effectiveFilters, source, sampledAt, unit, totals, moves, completeness, residual, warnings`. Chaque ligne reçoit `uci, san, counts?, sampleState, engine?, preparation?`. Séparer le contexte du nom de la clé d'agrégats.

- Clé de cache par version de schéma, source, portée de compte si privée, variante, clé canonique, filtres triés, période, taille demandée et options d'inclusion. Invalider les données personnelles à chaque import ou suppression. Calculer le tri et les seuils dans une projection séparée.
- Regrouper les requêtes identiques. Une seule requête simultanée par file d'accès au fournisseur, y compris les écrans secondaires. Après 429, observer [au moins une minute de pause](https://lichess.org/page/api-tips), plus si demandé. Limiter les relances, annuler le travail de fond devenu inutile.
- Durées proposées sous réserve des droits de conservation, 24 h pour agrégats récents et 30 jours pour période close. Rendre visible la date d'un cache expiré. Rafraîchir en arrière-plan, éviter de fusionner des relevés hétérogènes.
- Déconnecté ou 401 → expliquer la liaison et maintenir les coups. 403 → expliquer l'indisponibilité. 429 → heure de reprise. Réseau ou 5xx → dernière donnée datée si autorisée. Réponse vide valide → aucune partie dans ce filtre. Top partiel → résidu. Moteur indisponible → aucun classement moteur. Insuffisance statistique → aucune promesse de couverture.
- Budget cible au premier pilote, au plus une requête prioritaire par cohorte et position manquante, préchargement suspendu sur connexion limitée, mesure du délai local séparée de la latence fournisseur.

## 7. Vues et réception

Arbre SVG miroir conservé, liste hiérarchique repliable, matrice par niveau, tableau statistique triable et vue « Étudier ». Afficher dans chaque vue le trait et une légende. Sur mobile, une seule branche développée par défaut, bouton explicite d'ajout, feuillet de détail et accès à toute la liste. Une bascule superpose « préparé », « rappel dû » ou « à vérifier ». Aucun détail essentiel exclusivement au survol.

La fiche de coup rassemble réponses principales, plan de structure, rupture, pièce à améliorer, danger, exercice, parties de référence autorisées et source de chaque conclusion. Les champs absents portent un motif. Les [tests O1–O6](TESTING_STRATEGY.md) et les stories E03 à E05 conditionnent la livraison.

## 8. État livré en 2.1

La liste légale, l’état de la source et la date des relevés sont en place dans les quatre vues d’**Ouvertures**. [Essais et limites](TESTING_STRATEGY.md#coups-légaux-et-accès-aux-données).

| Situation | Comportement |
|---|---|
| Relevé de moins de 24 h | Affiché avec sa date, sans nouvelle demande |
| Relevé plus ancien ou sans date | Affiché avec sa date, puis actualisé. Conservé si l’actualisation échoue |
| 401 ou 403 | Aucune nouvelle demande avant une liaison ou un clic sur **Réessayer** |
| 429 | Pause d’au moins une minute, doublée à chaque refus de suite jusqu’à 16 minutes. Reprise automatique |
| 5xx ou réponse illisible, coupure | Aucune demande pendant 30 s ou 10 s. Reprise au retour du réseau, à la navigation suivante ou par **Réessayer** |

Une étude ou une construction de répertoire attend la fin d’une pause au lieu d’échouer. Restent pour la suite la période et les filtres appliqués (2.2), puis des chiffres identiques dans toutes les vues (2.3).

## 9. API Lichess ou base locale

Comparaison faite le 31 décembre 2026. Les chiffres du prototype viennent de sa documentation sur `origin/feature/local-explorer-db` à `5dca3e2`. Il n’a pas été exécuté ici. Ceux des exports viennent de [database.lichess.org](https://database.lichess.org).

| Critère | API Lichess, en place | Base locale, prototype |
|---|---|---|
| Couverture | Toute position connue de Lichess. Niveaux, cadences et période | Un mois de parties, 20 premiers demi-coups, positions vues au moins 3 fois. Niveaux et cadences, pas de période. L’API complète le reste |
| Fraîcheur | À la demande, puis cache de 24 h | Mensuelle. L’export de novembre 2026 date du 2 décembre |
| Accès | Compte Lichess lié, une demande à la fois, pause en cas d’excès | Sans compte ni réseau une fois la base construite |
| Droits | Conditions du service. Durée de conservation du cache à qualifier | Exports sous licence CC0, usage commercial autorisé |
| Coût | Aucun stockage, dépendance au service | 95 millions de parties et 30,9 Go compressés à lire pour novembre 2026. Environ 1 h 30 sur 16 cœurs et plusieurs Go de base |
| Intégration | Faite | Python 3.10. Procédure documentée pour Windows seulement. Huit fichiers en conflit avec la branche actuelle et un second cache à réunir avec celui de la 2.1 |

**Proposition, à valider par le fondateur.** Garder l’API pour 2.2 et 2.3. Réexaminer ensuite la base comme source supplémentaire derrière le même état et le même format, en commençant par un échantillon. L’argument le plus fort en sa faveur est l’accès des joueurs sans compte Lichess, qui n’ont aucune statistique aujourd’hui. Cela suppose une base hébergée par ChessLab, dont le coût reste à chiffrer.
