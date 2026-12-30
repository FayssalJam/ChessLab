# Vision produit et périmètre du MVP

[Plan](README.md) · [Arbitrages](DECISIONS.md) · [Parcours UX](UX_MAP.md)

## Proposition testable

Un amateur qui vient de perdre une pièce doit pouvoir **retrouver la décision qui l'a mis en difficulté, travailler une cause plausible et voir quelques jours plus tard s'il reconnaît le danger ailleurs**. Un autre joueur peut démarrer par son répertoire et travailler la même compétence. L'action attendue à la prochaine partie doit tenir en une phrase.

Exemple de restitution envisagée après une erreur de clouage, uniquement si les preuves correspondantes existent.

> Vous avez compté un cavalier comme défenseur. Quel coup pourrait-il jouer sans exposer son roi ? Essayez d'abord sur cette position, puis sur une autre où la pièce peut se déplacer le long de la ligne.

## Publics et hypothèses

| Segment | Déclencheur et obstacle | Première valeur à montrer | Validation |
|---|---|---|---|
| Débutant complet | Ne sait pas si un coup est permis | Montrer les destinations et l'échec, accès aux bases | Observation guidée de la première partie, parcours complet ultérieur |
| Occasionnel | Quelques minutes après une défaite | Exercice sans création de compte, reprise locale | Trouve et termine une activité en 5 min |
| Amateur en stagnation, priorité | Répète une erreur sans savoir pourquoi | Rejouer, comparer deux explications, plan de 10 min | Décrit le geste à refaire et le réessaie sans aide à J+7 |
| Club et préparation, priorité secondaire | Trop de variantes, peu de temps | Une réponse non couverte, un plan et un rappel | Sauve une ligne, retrouve la raison du choix après dérivation |
| Confirmé ou avancé | Veut vérifier des alternatives | Filtres datés, moteur paramétré, PGN récupérable | Reproduit l'analyse, signale une conclusion fragile |
| Entraîneur | Doit distinguer erreur et cause | Revue de contenu avec contre-exemples | Accord entre deux relecteurs, motifs de désaccord consignés |
| Club, école, famille | Suivi de groupe et confidentialité | Séparation des rôles et visibilité contrôlée | Entretiens avant toute fonction collective |

Cible proposée pour le pilote français sur le web, adultes amateurs se déclarant autour de 800–1 800 en ligne. Conserver source, cadence et date de chaque classement. Aucun seuil d'accès, aucune conversion automatique. Recruter aussi des personnes sans Elo.

## Lecture concurrentielle

Repérage documentaire au 30 décembre 2026. Aucune conclusion de supériorité, de part de marché ou d'efficacité comparative. Les liens indiquent des capacités documentées.

| Référence et observation | Enseignement utile | Expérience ChessLab à comparer |
|---|---|---|
| [Lichess](https://lichess.org/features) propose l'exploration personnelle et [des cohortes filtrables](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/lichess.yaml). | L'accès aux fréquences est une attente de base. | À partir d'une même ouverture, faire identifier une branche fréquente oubliée et justifier le dénominateur. |
| [ChessTempo](https://chesstempo.com/opening-training/) associe création de répertoire et répétition espacée. | Retrouver un coup est déjà une proposition établie. | Mesurer séparément rappel et capacité à jouer le plan après déviation. |
| [MoveTrainer de Chessable](https://support.chess.com/en/articles/10319322-how-does-the-spaced-repetition-scheduling-work) allonge les intervalles en fonction du résultat. | Rendre la prochaine révision prévisible. | Comparer deux ordres de révision à temps égal sur un test indépendant. |
| [Chess.com Game Review](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app) permet de réessayer. [Skills](https://support.chess.com/en/articles/16243840-what-are-skills-on-chess-com) valorise déjà des comportements repérés en partie. | Lier les parties et les compétences est aussi un terrain concurrentiel. | Tester si la distinction entre faits et hypothèses et le contrôle différé aident le joueur à expliquer puis corriger son erreur. |

La valeur distinctive à tester est la continuité entre **branche rencontrée, cause à vérifier, entraînement et preuve de transfert**. Une nouvelle bibliothèque ou des points supplémentaires ne valideraient pas cette hypothèse.

## Contrat de périmètre proposé

| Moment | Livrable observable au MVP commercial (phase 6) | Report explicite |
|---|---|---|
| Entrée | Web en français, invité local et compte avec restauration, objectif et durée facultatifs, diagnostic court interrompable, accès direct aux ouvertures | Applications natives, langues supplémentaires, comptes collectifs |
| Exploration | Standard, FEN et PGN, 34 entrées conservées, arbre miroir et étude, liste complète, filtres réels Lichess autorisés et parties propres, lecture des transpositions, score et moteur distincts | Index mondial, préparation automatisée d'adversaires, variantes du jeu |
| Préparation | Un répertoire actif par couleur, variantes secondaires, notes, import et export PGN avec branches, rappel, simulation empirique et débrief de plan | Catalogue de répertoires multiples, partage, génération stylistique exhaustive |
| Apprentissage | 5 mondes, 2 régions chacun, 2 chemins généralistes, 1 aventure personnalisable. 100 compétences décrites au premier niveau, dont 20 enseignables et mesurables, 20 leçons et 240 positions distinctes revues au minimum. Bibliothèque initiale conservée et classée. | Autres mondes, 400 compétences, bibliothèque historique et usine de création à grande échelle |
| Entraînement | Séances 5, 10 et 20 min, exercices à choix de cases, ligne, coup, plan, finale, tests aveugles, rappels, bilan et reprise | Séances 45–60 min programmées, chronométrie compétitive et simulations avancées |
| Analyse | Import PGN et saisie, couleur confirmée, revue critique, écart au répertoire, contre-test, rappel puis position inconnue. Scanner et parties moteur maintenus | Synchronisations externes automatiques, analyse de masse et diagnostic de toutes les familles |
| Suivi et coach | Preuves, confiance, échéance, transfert si observable. Coach IA en modes dialogue socratique et analyste avec outils vérifiés, limites d'usage et repli explicite | Coach de compétition, entraînement de modèles sur les traces, réseaux sociaux |
| Vente | Une formule gratuite utile et une formule payante testée, activation, annulation et retour au gratuit sans perte. Export, effacement, assistance et budget par compte | Deuxième niveau premium, B2B, achats des mineurs |

Les quantités sont des cibles de capacité à arbitrer. Les contenus existants comptent après requalification. Une bêta peut tester deux mondes sans paiement. La phase 6 exige la chaîne complète, y compris le coach validé et les droits premium. Toute réduction visible du périmètre repasse par [D01 et D02](DECISIONS.md).

## Mesurer un bénéfice

**Indicateur central proposé.** Sur 28 jours glissants, nombre de couples distincts (joueur, compétence) accédant pour la première fois au statut durable selon [la règle versionnée](LEARNING_ENGINE_SPEC.md), divisé par les joueurs ayant terminé au moins une activité pédagogique dans la fenêtre. Inclure les actifs sans acquisition. Afficher numérateur, dénominateur, cohortes d'ancienneté, version et proportion ayant eu le recul nécessaire. Un retour à un ancien statut ne crée aucun nouveau crédit.

| Mesure complémentaire | Définition et limites |
|---|---|
| Activation | Nouveaux inscrits ayant terminé une séance et ouvert son bilan en 24 h / inscrits observables 24 h. Analyser séparément les invités mesurables. |
| Rétention pédagogique | Premiers essais autonomes réussis sur familles de positions réservées à J+7 puis J+30 / essais éligibles dans chaque fenêtre. Publier aussi les absents / invités éligibles. |
| Transfert | Erreurs confirmées / opportunités comparables dans des parties ultérieures, avec nombre de parties, cadence, adversaires et incertitude. Voir [diagnostic](DIAGNOSTIC_ENGINE_SPEC.md). |
| Usage et viabilité | Retour J1/J7/J30/J90 par cohorte ayant le recul nécessaire, séances terminées / commencées, passage payant / comptes exposés, résiliations / payants en début de mois, coût par actif et satisfaction après séance. |
| Garde-fous | Taux d'indices, faux positifs revus, temps pour commencer, abandons, données manquantes, erreurs d'import et coût par acquisition durable. |

**Validation en deux temps.** D'abord deux séries proposées de six entretiens observés avec tâches identiques et ordre alterné, sur mobile et ordinateur. Les résultats servent à corriger les parcours. Ensuite, répartir par joueur entre programme explicable et liste fixe, à temps, niveau initial et banque de contenus comparables. Mesure principale préenregistrée à J+7 sur positions inconnues, confirmation à J+30 et en partie. Dimensionner après estimation de la variance pilote. Rapporter intervalles, abandons et effet par cohorte. En l'absence de signal fiable, revoir la pédagogie avant de multiplier les mondes.
