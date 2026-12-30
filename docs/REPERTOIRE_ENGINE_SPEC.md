# Répertoire, couverture et simulation

[Plan](README.md) · [Explorer](OPENING_EXPLORER_SPEC.md) · [Mémoire](LEARNING_ENGINE_SPEC.md)

## Construire sans perdre

Un répertoire appartient à un compte et à une couleur. Il a une racine standard ou FEN nommée, des choix principaux, alternatives et notes privées. « Mon choix » est une décision éditoriale. « Réponse rencontrée » est une observation. L'une ne renseigne jamais la fréquence de l'autre.

- **Ajouter** depuis le plateau, le tableau, l'arbre ou une étude. Choisir le coup, le chemin entier ou les branches cochées. Vérifier coups, préfixes, alternances et transpositions. Un fragment non relié reste une étude accessible avec sa propre racine.
- **Importer** par lecture des tags, du trait, des variations imbriquées, commentaires traités en texte et NAG. Prévisualiser ajouts, doublons, conflits de choix principal et erreurs de chemin. Transaction sur la sélection validée. Un simple historique linéaire chess.js ne suffit pas pour l'arbre PGN.
- **Modifier** avec révision attendue, différence affichée et possibilité de restaurer une version comme nouvelle révision. Conserver les notes d'une ligne retirée dans l'historique autorisé. Archiver une ligne suspend ses rappels. Effacer définitivement supprime aussi les liens privés concernés après confirmation.
- **Exporter** avec variations, numérotation depuis le FEN, tags SetUp/FEN si nécessaires, résultat et notes au choix. Développer une transposition dans chaque chemin fini. Couper la récursion sur cycle actif ou profondeur explicitement choisie, signaler toute limite avant l'export. Le rapport d'aller-retour compare chaque suite UCI et les annotations.
- **Suggérer** à partir de la fréquence de rencontre, des choix existants, du budget de travail et d'une vérification moteur. Proposer plusieurs options commentées. Les conflits avec une décision manuelle exigent un choix. Le générateur stylistique complet vient après mesure de l'usage.

## Trois questions de couverture

1. **Ai-je une réponse ?** À un nœud adverse, somme des fréquences des coups observés pour lesquels une suite personnelle légale est retenue. Conserver une catégorie distincte pour les coups omis et les parties qui ne permettent pas de répondre.
2. **Jusqu'où suis-je préparé ?** Fixer racine, camp, version, horizon H en demi-coups, cohorte et date. Mesurer la masse qui atteint l'horizon avec toutes les décisions personnelles requises. Choisir un horizon se terminant sur une décision du joueur. Afficher aussi une courbe par décision, sans additionner ses niveaux.
3. **Que sais-je réellement jouer ?** Refaire la mesure en exigeant à chaque décision retenue deux rappels autonomes réussis à jours distincts dont un après au moins sept jours, sans échec ultérieur non résolu. C'est un seuil de rappel de répertoire à calibrer. La compréhension du plan et la maîtrise d'une compétence ont leurs propres preuves.

### Algorithme à horizon fini

Au départ, masse 1. Chaque chemin porte sa masse, la profondeur restante, l'historique et un indicateur « rappel encore confirmé ». Calculer avec des valeurs non arrondies. À chaque niveau, conserver la masse entrante.

| État | Opération |
|---|---|
| Notre tour | Appliquer une politique explicitée, principale de poids 1 par défaut, ou mélange dont les poids totalisent 1. Choix absent pour une position connue → lacune. Ne pas multiplier par la fréquence publique de notre coup. |
| Tour adverse | Pour chaque réponse connue, propager la masse × fréquence conditionnelle de l'arête dans la cohorte. Toute masse omise va dans « inconnue ». Distribution manquante ou incompatible → toute la masse locale est inconnue. |
| Rencontre d'une transposition | Partager la lecture des données. Additionner seulement les masses de préfixes disjoints ayant le même état futur, horizon, contexte de choix et droits d'historique. Ne jamais recopier l'effectif public par chemin. |
| Répétition | L'horizon décroît strictement. Si l'historique impose une fin, la classer séparément. Si l'information manque, arrêter et classer inconnu. |
| Horizon atteint | Classer en préparé confirmé ou préparé à réviser selon l'indicateur de rappel. |
| Partie terminée avant H | Isoler la masse terminale, avec résultat si connu, hors des lignes à préparer encore. |

Pour une racine de masse 1, **confirmé + préparé à réviser + lacune + inconnu + terminal = 1**. Couverture théorique prouvée = les deux premiers termes. Couverture rappelée = le premier. Afficher la masse inconnue et la borne supérieure théorique obtenue en l'ajoutant, hors terminal. Sans observations utiles, dire « couverture indéterminée ». Une estimation par produit de fréquences marginales conditionnées à la position suppose que la cohorte reste comparable tout au long du chemin. Elle n'établit pas une probabilité personnelle certaine.

**Test algébrique sans statistiques de production.** Deux réponses disjointes de poids a et b, résidu u tel que a+b+u=1. La première a une réponse apprise, la seconde n'en a aucune. Au premier horizon, confirmé = a, lacune = b, inconnu = u. Si les deux branches préparées transposent ensuite et partagent une continuation de poids c, sa masse est (a+b)c. Le nombre d'occurrences dans le dessin ne multiplie pas c.

**Ordre de travail.** Traiter d'abord une réfutation vérifiée à conséquence grave. Pour les autres, comparer la masse atteignable non rappelée et le temps estimé, puis la récurrence personnelle à cadence comparable et les prérequis. Une branche sans donnée peut recevoir une sonde volontaire. Expliquer le rang en une phrase et permettre de l'ignorer.

## Simulation

| Mode | Décision adverse | Valeur de preuve |
|---|---|---|
| Apprendre puis guidé | Branche choisie, plan et indices graduels | Exposition ou réussite aidée |
| Rappel | Échéance Leitner de ligne ou de décision | Rappel autonome uniquement sans aide |
| Adversaire représentatif | Tirage selon les masses empiriques de la cohorte figée à chaque position | Réaction pratique. Conserver le contexte du tirage |
| Faiblesses et lignes critiques, extension | Poids sur erreurs et dangers, règle affichée | Remédiation ciblée |
| Branches équilibrées ou aléatoires, extension | Uniforme ou poids configurés, paramétrage visible | Diversification |
| Pièges et compréhension | Contre-exemple revu ou question sur le plan, MVP pour la question de sortie | Compréhension distincte du rappel |
| Partie complète | Passage explicite au moteur depuis la position de sortie | Décision de milieu de partie, aucune assimilation à la cohorte |

Avant le tirage, figer référence d'instantané, version du répertoire, stratégie et graine de test. Trier par UCI pour la reproductibilité, former les intervalles cumulatifs et tirer dans [0,1[. Si le résidu est sélectionné, tenter d'étendre **la même** distribution, sinon terminer comme non documenté. Un mode restreint aux réponses connues exige une indication de la masse retenue et une normalisation explicite. Une réponse observée hors répertoire est jouée puis signalée comme lacune. Un coup légal divergent du joueur est une déviation, à analyser séparément.

À la sortie, demander quelle pièce améliorer ou quelle rupture préparer, puis proposer la position commentée, le concept associé, l'ajout de la branche et une révision. Pour une structure de pion dame isolé reconnue, relier F08.01 et F09.02 si les ressources sont validées. Sans ressource validée, proposer l'analyse libre. Les scénarios R1–R4 de la [stratégie](TESTING_STRATEGY.md) vérifient la conservation de masse, l'export et la distribution.
