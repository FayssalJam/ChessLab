# Référentiel pédagogique initial

[Plan](README.md) · [Mondes](WORLDS_AND_GAMIFICATION.md) · [Évaluation](EXERCISE_ENGINE_SPEC.md)

**100 propositions de compétences** réparties entre les 18 familles de la spécification. Ce sont des objectifs de travail à valider avec un entraîneur. Les 20 premières fiches détaillées ci-dessous forment le noyau mesurable du MVP. Les 80 autres sont des entrées de conception, sans promesse de cours publiés. Le volume à terme demeure celui du document fondateur.

## Index stable

La colonne des objectifs est ordonnée. Le premier objectif de F01 a le code F01.01, puis F01.02, etc. Après attribution, aucun code n'est réutilisé. Un ajout reçoit un nouveau code même s'il est affiché avant les autres.

| Famille | Domaines de départ | Comportements à acquérir dans l'ordre des identifiants |
|---|---|---|
| F01 Fondamentaux | Règles, fins de partie | Distinguer déplacements et captures • sortir d'un échec • vérifier le roque • appliquer prise en passant et promotion • distinguer mat, pat et nulles |
| F02 Vision et perception | Attaques, alignements, changements | Repérer les défenseurs • lire un alignement • repérer une pièce sans protection • mettre à jour les attaques après un coup • tracer les cases d'un cavalier • suivre une diagonale libérée • reconstruire une relation masquée |
| F03 Tactique | Motifs, réfutation, combinaisons | Réaliser une fourchette • exploiter un clouage absolu • vérifier un mat du couloir • écarter un faux gain • créer une enfilade • détourner un défenseur • combiner attraction et découverte |
| F04 Calcul et visualisation | Candidats, réponses, positions finales | Générer des candidats • chercher la meilleure réplique • reconstruire après deux demi-coups • comparer les positions finales • calculer une branche secondaire • repérer un coup intermédiaire • choisir un point d'arrêt |
| F05 Processus de réflexion | Routine, décision | Examiner le dernier coup • vérifier les menaces • classer les coups forcés • contrôler la décision avant exécution • adapter la routine au temps restant |
| F06 Évaluation | Bilan, dynamique | Comparer le matériel • mesurer l'activité • évaluer la sécurité des rois • distinguer avantages temporaires et durables • hiérarchiser les déséquilibres |
| F07 Stratégie positionnelle | Pièces, cases | Identifier une mauvaise pièce • installer un avant-poste • exploiter une colonne • décider d'un échange • restreindre le jeu adverse |
| F08 Structures de pions | Faiblesses, ruptures | Reconnaître un pion dame isolé • repérer la base d'une chaîne • exploiter une majorité • choisir une rupture en Carlsbad • préparer des pions pendants à avancer |
| F09 Planification | Cibles, exécution | Définir une cible • associer une structure à un plan • ordonner deux améliorations • réviser le plan après une rupture • comparer deux plans concurrents |
| F10 Anticipation et prophylaxie | Intentions, prévention | Nommer une menace immédiate • prévoir l'amélioration adverse • neutraliser une rupture • choisir un coup à double but • distinguer danger et menace imaginaire |
| F11 Attaque et initiative | Roi, temps | Compter les attaquants utiles • ouvrir une ligne vers le roi • conserver l'initiative • tester un sacrifice • savoir interrompre l'attaque |
| F12 Défense | Ressources, résistance | Inventorier les parades • échanger un attaquant • créer une fuite • chercher un contre-échec • construire une forteresse |
| F13 Ouvertures | Choix, rappel, transition | Justifier un développement • retrouver une réponse préparée • reconnaître une transposition • proposer un plan de sortie • repérer une déviation fréquente • comparer deux répertoires • préparer une variante critique |
| F14 Finales | Mats, courses et opposition | Mater avec dame et roi • entrer dans le carré • prendre l'opposition • éviter le pat • mater avec tour et roi • construire le pont de Lucena • défendre selon Philidor |
| F15 Conversion | Simplification, précision | Stabiliser l'avantage • supprimer le contre-jeu • choisir la bonne simplification • créer une seconde faiblesse • convertir un pion passé |
| F16 Intelligence compétitive | Temps, risque | Répartir son temps • reconnaître une décision critique • choisir un risque pertinent • réagir à une erreur • jouer une finale sous pression |
| F17 Culture échiquéenne | Modèles, comparaison | Prédire un coup de partie modèle • expliquer une manœuvre • comparer deux styles de défense • reconstruire un tournant • transférer un motif historique |
| F18 Méthodologie d'entraînement | Autoanalyse, consolidation | Annoter avant moteur • formuler une question vérifiable • classer une erreur • planifier un rappel • contrôler un progrès en partie |

## Vingt objectifs mesurables du premier cycle

Les prérequis sont diagnostiques. « Libre » signifie qu'aucune validation préalable n'est exigée. Un rappel de règle est accessible sur demande. Chaque ligne décrit un geste à observer et un moyen d'éviter les faux positifs.

| ID | Prérequis suggérés | Épreuve autonome | Contre-épreuve ou erreur à isoler |
|---|---|---|---|
| F02.01 | Libre | Marquer toutes les pièces qui contrôlent une case | Rayon bloqué, contrôle géométrique et reprise légale distincts |
| F02.02 | Libre | Donner attaquant, écran et cible dans l'ordre | Décaler la cible d'une case, refaire avec les Noirs |
| F02.03 | F02.01 | Sélectionner les pièces attaquées sans défense géométrique | Une pièce non protégée peut être tactiquement imprenable |
| F02.04 | F02.01 | Comparer les cibles avant et après le dernier coup | Déplacement ouvrant une ligne derrière la pièce |
| F03.01 | F02.03, F04.02 | Jouer une attaque double puis vérifier le gain | Les deux cibles peuvent être défendues par une réponse unique |
| F03.02 | F02.02, F04.02 | Ajouter une attaque sur une pièce clouée au roi | Pièce mobile dans l'axe ou interposition |
| F03.03 | F02.01 | Jouer un mat sur la dernière rangée et nommer les cases de fuite neutralisées | Une défense ou une fuite suffit à invalider la réponse |
| F03.04 | F04.03 | Refuser une combinaison après avoir donné la réfutation | Paire de positions avec et sans ressource adverse |
| F04.01 | Libre | Proposer deux candidats distincts et pertinents avant analyse | Introduire un coup calme, éviter la récitation des seuls échecs |
| F04.02 | F04.01 | Fournir une défense critique après un candidat | Tester une parade non naturelle et une alternative équivalente |
| F04.03 | F02.04 | Sans déplacer, nommer les occupants et lignes après deux demi-coups | Une capture libère une case et en occupe une autre |
| F04.04 | F04.02, F04.03 | Classer deux positions finales et justifier le facteur décisif | Matériel identique, activité ou danger différent |
| F13.01 | Libre | Choisir un développement et sa fonction précise | Un gain tactique vérifié peut primer sur le développement |
| F13.02 | F13.01 | Restituer une décision du répertoire des deux côtés d'une transposition | Une alternative valable peut rester hors répertoire |
| F13.03 | F02.04 | Relier des ordres de coups équivalents | Même placement avec droits de roque différents |
| F13.04 | F13.01, F04.01 | Nommer une rupture ou une amélioration et sa condition | Changer la réponse adverse pour invalider le plan automatique |
| F14.01 | Libre | Réduire l'espace, rapprocher le roi et mater légalement | Le pat interrompt la réussite |
| F14.02 | Libre | Choisir le trajet du roi pour rattraper un pion | Changer le trait ou la possibilité de double pas |
| F14.03 | F14.02 | Choisir une case maintenant le résultat de la finale de pions | Pion tour, réserve de tempo ou opposition distante |
| F14.04 | F14.01 | Conserver une réponse légale avant le mat forcé | Comparer pat immédiat et mat effectif |

## Graphe et contrat éditorial

Famille → domaine → compétence → micro-compétence structure la lecture. Les arêtes typées `requires`, `reinforces`, `contrasts`, `diagnoses` et `transfers_to` autorisent les relations entre familles. Les dépendants sont obtenus par inversion des prérequis. Une association secondaire ne délivre pas de crédit par défaut. Refuser les prérequis cycliques, références retirées sans remplaçant et compétences publiées sans épreuve. Un lien de renforcement peut être réciproque.

| Champ obligatoire d'une fiche | Exemple de brouillon F03.02, version 1 |
|---|---|
| Identifiant, nom et description | F03.02, exploiter un clouage absolu. Vérifier la contrainte réelle avant d'ajouter un attaquant |
| Familles, domaines et difficulté | Principale F03, secondaires F02 et F04, motifs et calcul, niveau initial 2/5 à calibrer |
| Prérequis et dépendants | F02.02 et F04.02. Dépendants déduits du graphe, aucun obligatoire dans le premier cycle. Renforce F03.04 |
| Micro-compétences | F03.02.a suivre le rayon, .b tester un déplacement légal, .c trouver l'attaque supplémentaire, .d examiner la meilleure défense |
| Concepts, signaux et erreurs | Pièce à longue portée, écran, roi en arrière-plan. Confondre clouage relatif et absolu, oublier un déplacement sur le rayon |
| Contextes et exceptions | Milieu de partie et ouverture, deux couleurs. Capture du cloueur, interposition ou déplacement dans l'axe si légal |
| Leçon, exercices et position | Leçon existante `pin` à reprendre, `pin#0` comme amorce, `pin#1` comme piège à discuter. FEN et variante vérifiée dans la [fiche exercice](EXERCISE_ENGINE_SPEC.md) |
| Validation et indicateurs | Réussite autonome sur plusieurs familles, défense correctement choisie, rejet d'un faux motif, test inédit retardé. Suivre réussite initiale, indices, délais et opportunités en partie |
| Révision | Politique learning-v1, rappel après erreur et sonde d'alignement en cas de difficulté persistante |
| Sources, version, statut | Catalogue du dépôt `738127f` et contrôle technique du validateur. Fiche v1 brouillon, droits, calibrage et revue humaine à consigner séparément |

Ce gabarit s'applique aux 100 codes avant publication de chaque fiche. Les affectations et exceptions devront être revues par un entraîneur. Les chapitres existants `method-think`, `iqp`, `fork`, `square` et `opposition` offrent des points de départ pour F05.01, F08.01, F03.01, F14.02 et F14.03. Une correspondance thématique ne constitue pas une validation éditoriale.
