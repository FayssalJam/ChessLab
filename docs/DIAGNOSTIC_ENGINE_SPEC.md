# Diagnostic individuel et transfert

[Plan](README.md) · [Moteur adaptatif](LEARNING_ENGINE_SPEC.md) · [Coach](AI_COACH_SPEC.md)

## Première séance

**Profil facultatif.** Objectif, temps et niveau déclaré en premier. Plateforme, classement par cadence, ancienneté, fréquence, ouvertures, préférences et compétitions seulement si utiles. PGN au choix, couleur confirmée avant interprétation. Sauter le test donne un plan exploratoire sans niveau affirmé.

**Sonde adaptative v1.** Proposer 4 à 8 questions, interromptibles à tout moment, budget cible six minutes. Commencer par une tâche de lecture accessible et une tâche liée à l'objectif. Difficulté 1 à 5. Après une première réussite sans aide monter d'un cran sur le même geste dans une autre famille, après un échec descendre d'un cran ou isoler le prérequis, après un indice garder le niveau et changer d'exemple. Si possible tester une autre famille de compétences. En cas de conflit, préférer une question qui sépare deux explications. Arrêter au budget, à huit questions ou lorsqu'une priorité et sa contre-épreuve suffisent à proposer une séance. Reprendre au prochain essai non divulgué.

Le pilote couvre vision, tactique, calcul, ouvertures et finales. Évaluation, stratégie, anticipation, défense et processus de décision au sens large restent « à explorer » en l'absence de sondes validées. Un diagnostic aussi court ne mesure pas tout le graphe. Fournir objectif, forces observées, priorité, contexte, effectif, incertitude, autre explication, test suivant et parcours. Ne pas extrapoler une cote ou des heures nécessaires.

## Taxonomie des symptômes

| Code et constat | Hypothèses concurrentes | Sonde discriminante |
|---|---|---|
| Dg01 Pièce perdue | Défenseur ignoré, menace manquée, sacrifice volontaire | Marquer les attaquants puis expliquer la compensation |
| Dg02 Tactique manquée | Alignement non perçu, candidat absent, défense mal calculée | Marquer le rayon, générer des coups puis fournir la réplique |
| Dg03 Calcul erroné | Image mentale inexacte, réponse omise | Reconstruire sans bouger puis comparer avec plateau |
| Dg04 Échange défavorable | Matériel mal compté, activité sous-estimée | Comparer les deux finales à matériel explicite |
| Dg05 Attaque précipitée | Initiative surestimée, ressource défensive oubliée | Inverser les rôles et trouver la parade |
| Dg06 Menace ignorée | Attention au dernier coup, menace mal évaluée | Nommer le changement puis vérifier la suite |
| Dg07 Passivité | Plan absent, choix défensif justifié | Sélectionner la pire pièce puis vérifier le contre-jeu |
| Dg08 Finale manquée | Technique inconnue, mauvais calcul du trait | Même structure avec trait inversé, puis demander la règle |
| Dg09 Gain non converti | Mauvaise simplification, contre-jeu sous-estimé | Choisir entre neutralisation et gain supplémentaire |
| Dg10 Écart d'ouverture | Oubli, transposition ou choix volontaire | Rappel hors séquence et justification du plan |
| Dg11 Erreur sous pression | Routine trop longue, automatisme fragile | Deux familles appariées avec et sans chrono. Suspendre cette hypothèse si les pendules manquent |

## Analyse après partie

1. Valider racine et séquences, retrouver le camp et le contexte, dédupliquer les parties. Ne pas transmettre au coach les identités des adversaires.
2. Examiner chaque décision du joueur avec profil moteur fixé. Relever les écarts au répertoire, changements de résultat démontrables et variations d'évaluation. Conserver le signe, le type mat ou cp, la profondeur et le statut. Une analyse absente reste absente.
3. Préfiltre proposé pour contrôle, perte d'au moins 100 cp du point de vue du joueur ou changement de statut de mat, plus les motifs ciblés. Rechercher plusieurs coups raisonnables à profondeur supérieure. Vérifier la stabilité, les variantes légales et les alternatives. Un seuil repère un candidat, il ne diagnostique rien.
4. Créer une opportunité même si le bon geste est réussi. Une étiquette de scanner seule ne suffit pas. Comparer aux décisions analogues, conserver les contre-exemples et demander l'intention avant de révéler le moteur.
5. Construire plusieurs hypothèses, demander une sonde qui peut les réfuter, consigner le résultat et reclasser les priorités. Si une réponse raisonnable manque à la grille, suspendre la note et ouvrir une revue.
6. Transformer le moment confirmé en exercice privé, puis en exercice proche, situation de mécanisme similaire dans un autre contexte, rappel et contrôle aveugle réservé. Ne pas utiliser la position d'origine pour prouver le transfert.

### Échelle de restitution

| Niveau | Condition initiale à calibrer | Formulation |
|---|---|---|
| Inconnu | Pas de preuve fiable, calcul incomplet ou camp incertain | « À vérifier » et une question |
| Faible | Un cas ou plusieurs répétitions de la même position | « Une explication possible… » |
| Modéré | Deux occasions indépendantes et une sonde cohérente | « Cette difficulté revient dans ces situations » avec références |
| Étayé | Occasions dans au moins trois parties, deux sondes contrastées sur des familles distinctes et aucune contradiction majeure | « Les tests indiquent une difficulté à… » dans le contexte mesuré |

Sans parties, afficher la confiance des **exercices** séparément et limiter l'inférence sur le jeu réel. Une contradiction rouvre l'hypothèse. Une déclaration du joueur documente son intention déclarée pour un moment, sans prouver une cause générale.

### Exemple de dossier

| Champ | Valeur de conception |
|---|---|
| Observation Dg02 | Dans la position de `pin#0`, le cavalier f6 est entre le fou b2 et le roi h8. Le déplacement g5 est légal. |
| Comportement possible | Si le joueur écarte g5, demander pourquoi et noter sa réponse séparément. |
| Hypothèses | F02.02 alignement absent, F04.02 reprise supposée possible, F03.02 mécanisme non généré |
| Test et réfutation | Demander la diagonale sans indice, puis les déplacements légaux du cavalier. Si les deux réponses sont correctes, diminuer la priorité perceptive et tester les candidats sur une autre position. |
| Suite | Confiance faible initiale, aucun crédit de maîtrise. Montrer les preuves et permettre de contester le rapprochement. |

## Mesure en partie

Avant et après le cycle, retenir des fenêtres comparables de 28 jours à même cadence, plateforme, niveau adverse et type d'occasion. Une opportunité est une décision où la compétence est requise selon une grille indépendante du verdict du joueur. Dédupliquer par partie, demi-coup et compétence. Échantillonner aussi les réussites pour revue humaine, sinon le dénominateur est biaisé.

Montrer erreurs confirmées / opportunités éligibles, parties, données manquantes et différence absolue. Seuil pilote proposé de dix occasions réparties sur cinq parties par fenêtre avant affichage d'une tendance. En dessous, afficher seulement les observations. Au-delà, estimer l'incertitude par rééchantillonnage de parties entières si le volume le permet. Ne conclure ni à un effet causal individuel ni à une progression si les conditions ont changé. Une amélioration sur exercices sans signal en partie déclenche un contrôle de contexte.
