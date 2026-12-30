# Moteur adaptatif et mémoire

[Plan](README.md) · [Diagnostic](DIAGNOSTIC_ENGINE_SPEC.md) · [Exercices](EXERCISE_ENGINE_SPEC.md)

## Entrées et preuves

Politique **learning-v1** proposée pour le pilote. Chaque seuil est une hypothèse opérationnelle à éprouver, sans prétention psychométrique. L'état est une projection reconstruite à partir de faits versionnés. Un changement de parcours ne modifie aucun fait.

Chaque tentative enregistre instance de question, version, compétence primaire et rôles secondaires, famille de positions, contexte, difficulté, premier choix, aides réellement délivrées, essais suivants, temps actif si fiable, correction, date, partition et mode. Un abandon est distinct d'une erreur. Un incident moteur entraîne une tentative non notée. Une question découverte en entraînement ne peut plus être qualifiée d'inédite pour ce joueur. Regrouper rotations, miroirs et variantes quasi identiques dans une famille éditoriale.

| État courant | Condition de proposition |
|---|---|
| Non étudiée | Aucune exposition ni sonde valide |
| Découverte | Concept présenté ou exemple consulté |
| En acquisition | Tentative valide, y compris aidée, avec retour explicatif |
| Comprise | Explication ou choix de raison correct et rejet d'un contre-exemple distinct |
| Appliquée | Compréhension vérifiée et deux premiers essais autonomes réussis sur deux familles différentes |
| Consolidée | Appliquée puis réussite sans thème ni aide sur une famille réservée à J+7 ou après |
| Maîtrisée | Consolidée puis nouvelle réussite autonome à J+30 ou après, sur une autre famille et un contexte différent. Afficher la portée « en exercices ». Si des parties comparables contredisent la maîtrise, ouvrir un réexamen avant revendication de transfert |
| À réviser | Deux échecs autonomes parmi les trois derniers essais distincts ou échec au contrôle retardé. Conserver l'état le plus élevé atteint et la cause de réouverture |

J0 est la première application validée du cycle courant. Exiger deux séances distinctes pour les tests retardés, avec au moins sept jours entre eux en cas de retard. Un succès isolé, même rapide, ne suffit jamais. Lors d'une réouverture, proposer une correction, deux familles autonomes puis un nouveau cycle retardé. L'absence déclenche une échéance, sans retrait d'acquis. Une seule preuve peut documenter plusieurs dimensions si la grille les observe séparément.

**Affichage.** Exposition, compréhension, réussite guidée, réussite autonome, rapidité, rétention, généralisation, transfert et maîtrise durable sont lisibles séparément. Vitesse = médiane du temps actif des premiers essais autonomes réussis de difficulté comparable, avec effectif et contexte. Masquer en cas de fenêtres inactives ou de mesure inadaptée. Transfert « non observé » par défaut, puis indices en parties comparables selon le [diagnostic](DIAGNOSTIC_ENGINE_SPEC.md).

## Révision

Conserver le point de départ Leitner. Pour une cible de rappel, succès autonome à échéance → avancer d'une boîte aux intervalles 1, 3, 7, 16, 35 jours, avec plafond de 35. Échec, solution affichée ou succès aidé → reprise guidée distincte si utile et nouvelle échéance à un jour. Une répétition volontaire avant échéance reste une pratique sans avancement. Après une erreur, la reprise immédiate ne restaure pas le crédit. Compter une progression de boîte au plus par jour local et par cible. Conserver l'instant UTC et le fuseau de planification.

Une cible de ligne, une décision de répertoire et une compétence ont des échéanciers indépendants. Le programmateur regroupe les activités redondantes. Les contrôles J+7/J+30 sont réservés et prioritaires sur une révision guidée susceptible d'en dévoiler la réponse.

## Sélection de la séance

1. Figer l'horloge, l'état, le catalogue, les objectifs, la durée et les versions. Filtrer les exercices retirés, incompatibles avec le mode ou déjà divulgués dans un test inédit.
2. Calculer par activité les variables dans [0,1] ci-dessous. Le score sert uniquement à ordonner des activités. Il n'est jamais affiché comme pourcentage de maîtrise.
3. Servir d'abord un contrôle retardé éligible s'il tient dans le budget et si le joueur accepte. Réserver ensuite un temps pour le but choisi et pour le bilan. Départager par échéance, puis identifiant stable. Replanifier uniquement le reste de la séance.
4. Éviter deux occurrences de la même famille de positions, au plus deux tâches successives du même format. Après deux échecs distincts, proposer une sonde du prérequis et une aide. Après deux réussites autonomes, augmenter d'un cran ou changer de contexte. Respecter les bornes du catalogue et les préférences d'accessibilité.
5. Si aucune activité compatible ne tient, proposer un rappel plus court ou terminer. Un manque de contenu inédit suspend la mesure concernée. Toute recommandation peut être remplacée avec sa justification.

| Poids proposé | Variable et calcul |
|---|---|
| 3 | Urgence = 0 avant échéance, sinon 0,5 + 0,5 × min(1, jours de retard / 7) |
| 3 | Fragilité = échecs parmi les trois derniers premiers essais autonomes distincts / effectif disponible, 0 sans essai |
| 2 | Objectif = 1 si lien direct, 0,5 si prérequis, 0 sinon |
| 2 | Transfert = 1 si occasion personnelle récente comparable, 0,5 pour un autre contexte pertinent, 0 sinon |
| 1 | Incertitude = 1 pour une sonde séparant deux hypothèses ouvertes ou pour l'initialisation, 0 sinon |
| 1 | Dépendance = 1 si un prérequis utile à la prochaine étape est fragile, 0 sinon |

Sommer les produits, conserver les deux contributions principales comme raison traduite. La durée est une contrainte stricte de planification, actualisée par les durées observées pour des activités comparables. Un arrêt ne produit jamais de note à lui seul.

| Durée proposée | Répartition en minutes, bilan compris dans le dernier bloc |
|---|---|
| Flash 5 | 1 rappel, 3 application, 1 bilan |
| Rapide 10 | 2 réactivation, 3 micro-leçon, 3 application, 2 situation et bilan |
| Standard 20 | 3 rappel, 4 automatisme, 4 leçon, 5 application, 4 situation et bilan |
| Extension 45 ou 60+ | Composer des blocs courts avec pause et partie commentée selon le temps restant |

**Exemple de décision.** Deux essais sur des alignements distincts ont échoué. Le joueur demande dix minutes de tactique. Une sonde F02.02 départage lecture du rayon et calcul. Si elle réussit, proposer F04.02 puis un clouage inédit d'entraînement F03.02. Si elle échoue, montrer l'écran et la cible puis un exercice d'alignement. La justification mentionne les deux essais et la compétence vérifiée. Un PGN ajouté en cours de séance ne remplace jamais l'item déjà affiché.

## Évaluer la politique

Comparer à une file par échéance seule, à durée égale, sur rétention différée et transfert. Tester d'abord les pondérations par rejeu chronologique, sans utiliser le futur. Réserver des joueurs et familles de positions hors calibration. Évaluer FSRS pour la date de rappel, IRT pour la difficulté des items, BKT pour les transitions de connaissances ensuite. Les comparer sur prévision hors échantillon, calibration, stabilité par groupe, bénéfice pédagogique prospectif, coût et explicabilité. Conserver la politique précédente si aucun bénéfice robuste n'est établi.
