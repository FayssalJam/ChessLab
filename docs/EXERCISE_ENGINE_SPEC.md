# Leçons et exercices interactifs

[Plan](README.md) · [Graphe](COMPETENCY_FRAMEWORK.md) · [Publication](CONTENT_FACTORY_SPEC.md)

## Contrat d'exécution

Une version d'item référence une position et son historique utile, le camp, l'orientation, la consigne accessible, l'objectif observable, les signaux et exceptions, les compétences, la famille de positions, la partition, la difficulté, les aides graduées, le juge, les alternatives admises et les explications datées. Masquer objectifs et aides dans les tests sans indication.

**Cycle.** Préparer → vérifier la position → servir la consigne → capturer la première réponse → arbitrer → expliquer → enregistrer une seule tentative → planifier la suite. Un retour à la liste suspend le travail, annule la minuterie et les appels moteur. Un signal tardif ne peut pas jouer dans l'item suivant. Une interruption système ne donne aucun échec. La réponse ne doit jamais être fournie dans les attributs ou le texte alternatif d'un item aveugle.

| Format MVP | Saisie | Juge et cas limite |
|---|---|---|
| Perception et menace | Ensemble de cases, pièces ou relations | Égalité d'ensembles ou grille de relations avec omissions et intrus. Ne pas confondre contrôle et coup légal |
| Ligne et calcul | Suite SAN ou UCI, variantes adverses, saisie sans déplacer | Rejouer chaque branche, identifier la première divergence, accepter plusieurs solutions documentées et mats équivalents selon objectif |
| Coup et candidats | Un coup ou ensemble de candidats | Alternatives prévalidées. Si un nouveau coup plausible apparaît, suspendre le verdict et vérifier avec le même moteur et budget. L'égalité d'évaluation ne prouve pas l'objectif |
| Plan et explication | Choix et justification structurée | Grille sur idée, condition et réponse adverse. Texte libre destiné au retour qualitatif, sans verdict automatique du LLM |
| Rappel d'ouverture | Décision depuis une occurrence ou transposition | Marquer correspondance, alternative ou déviation. Un coup hors ligne personnelle peut être valide |
| Partie à objectif | Séquence interactive avec défense adverse vérifiée | Résultat et condition explicite, distinguer pat, mat, promotion, tenue sur durée et gain démontré. Incertitude si preuve insuffisante |

Extensions par composition des mêmes juges, mémoire de plateau, visualisation masquée, chronométrie facultative, évaluation et échanges, prophylaxie, défense, initiative, conversion, prédiction de partie modèle. Une mise en situation sans thème doit aussi admettre « aucune combinaison pertinente » lorsque cette conclusion a été vérifiée.

## Leçon témoin F03.02

**Geste à transformer.** Le débutant voit une pièce attaquée et suppose qu'elle peut fuir. Le joueur expérimenté calcule d'abord ce que le déplacement découvrirait, puis cherche les défenses adverses. La différence observée est la vérification effective du rayon.

Position A du catalogue `pin#0`, puis B construite pour la comparaison. Les Blancs ont le trait.

```text
A  7k/pp2pp1p/5n2/8/6P1/8/PB3P1P/6K1 w - - 0 1
B  6k1/pp2pp1p/5n2/8/6P1/8/PB3P1P/6K1 w - - 0 1
```

| Étape du standard | Interaction et preuve attendue |
|---|---|
| 1. Objectif | Ajouter une attaque en s'assurant que la cible ne peut pas fuir directement |
| 2. Prérequis | Faire repérer un alignement et une réponse adverse, sinon proposer F02.02 ou F04.02 |
| 3. Concept | Sélectionner la pièce qui protège son roi en faisant écran |
| 4. Mécanisme | Suivre la diagonale b2–c3–d4–e5–f6–g7–h8 |
| 5. Signaux | Nommer le fou, le cavalier et le roi avant de déplacer |
| 6. Position commentée | Sur A, g5 attaque le cavalier f6. Son déplacement exposerait le roi h8 |
| 7. Progression | D'abord marquer les trois pièces, ensuite retirer le tracé et trouver l'attaque, puis inverser l'orientation |
| 8. Contre-exemple | Sur B, le roi est en g8. Après g5, le cavalier peut notamment jouer Ne4 |
| 9. Exceptions | Tester dans d'autres positions une interposition ou le déplacement d'une pièce à longue portée le long du rayon |
| 10. Guidage | Indice 1 « Où finit la diagonale ? » puis indice 2 « Quelle cible le pion g4 peut-il attaquer en avançant ? » |
| 11. Autonomie | Nouvelle famille de positions revue, trouver une attaque et citer une défense légale |
| 12. Situation aveugle | Mélanger vrais et faux motifs, sans titre de leçon, sans flèche ni barre d'évaluation |
| 13. Automatisme | « Si cette pièce bouge, quelle ligne s'ouvre ? » |
| 14. Évaluation | Vérifier le coup, la contrainte et la distinction avec B. Un coup mémorisé seul ne suffit pas |
| 15. Révision | Rappel à un jour, puis contrôles indépendants selon [learning-v1](LEARNING_ENGINE_SPEC.md) |

Vérification locale par chess.js 1.4.0, g5 légal sur A et B. Après ce coup, zéro déplacement légal du cavalier f6 sur A et six sur B. Cela ne qualifie pas tous les plans ni la valeur de g5 sur B. A et B appartiennent à **une seule famille** et ne peuvent servir l'une de contrôle inédit après l'autre. Les exercices supplémentaires des étapes 9, 11 et 12 restent à produire et à réviser.

**Retour après réponse.** Montrer le premier point d'écart, ce qui a changé sur l'échiquier, une réplique vérifiée, une autre possibilité valable et le geste à réessayer. Distinguer « résolu avec aide » de « réussi au premier essai ». En partie ultérieure, rechercher si le joueur vérifie le défenseur contraint dans d'autres configurations.
