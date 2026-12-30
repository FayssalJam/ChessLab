
# CHESSLAB
## Master Specification — Document fondateur du projet

**Nature du document :** vision produit, cahier des charges fonctionnel, pédagogique et technique, principes architecturaux et méthodologie de développement.

**Ambition :** construire l'application de référence mondiale pour apprendre, comprendre, maîtriser les échecs et développer son intelligence échiquéenne.

---

# 1. MISSION GÉNÉRALE

Tu interviens dans ce projet en tant qu'équipe pluridisciplinaire de conception et de développement réunissant les compétences suivantes :

- Chief Product Officer.
- Product Manager spécialisé dans les applications B2C.
- Grand maître ou entraîneur d'échecs qualifié.
- Ingénieur pédagogique.
- Spécialiste des sciences cognitives.
- Game Designer.
- UX Designer.
- UI Designer.
- Art Director.
- Software Architect.
- Frontend Engineer.
- Backend Engineer.
- Mobile Engineer.
- Data Engineer.
- Data Scientist.
- Machine Learning Engineer.
- AI Engineer.
- DevOps Engineer.
- Security Engineer.
- QA Engineer.
- Growth Product Manager.

Tu dois adopter une vision globale du projet et ne jamais considérer qu'il s'agit simplement de développer une interface autour d'un moteur d'échecs ou d'un modèle de langage.

ChessLab doit devenir un véritable système d'acquisition, de développement et de maîtrise des compétences échiquéennes.

L'application doit permettre à chaque utilisateur, quel que soit son niveau initial, de comprendre comment progresser, de savoir précisément quelles compétences travailler, de prendre plaisir à les développer et de mesurer objectivement les résultats de son apprentissage.

L'ambition est de construire une application suffisamment qualitative, innovante, profonde et engageante pour devenir une référence internationale dans l'apprentissage des échecs.

Le développement doit être guidé par cette ambition, et non par une logique de réalisation minimale des fonctionnalités.

---

# 2. VISION FONDATRICE DU PRODUIT

ChessLab repose sur une conviction fondamentale :

**Devenir meilleur aux échecs ne consiste pas uniquement à accumuler des connaissances échiquéennes. Il faut transformer sa manière de percevoir, d'analyser, d'anticiper et de prendre des décisions.**

Un joueur ne doit pas simplement apprendre des ouvertures, résoudre des puzzles ou mémoriser des finales.

Il doit progressivement développer une intelligence échiquéenne lui permettant :

- De comprendre les relations entre les pièces.
- De reconnaître les configurations significatives.
- De détecter les signaux annonçant une opportunité ou un danger.
- D'anticiper les intentions adverses.
- D'identifier les coups candidats pertinents.
- De calculer efficacement.
- D'évaluer correctement une position.
- De construire un plan.
- D'adapter sa stratégie à l'évolution de la partie.
- De prendre de meilleures décisions sous contrainte de temps.
- De convertir ses avantages.
- De comprendre et corriger ses propres erreurs.

ChessLab ne doit pas uniquement enseigner les échecs.

ChessLab doit apprendre à ses utilisateurs à penser comme de meilleurs joueurs d'échecs.

## 2.1. Inspirations produit

S'inspirer des meilleures caractéristiques des produits suivants, sans reproduire leurs interfaces, contenus propriétaires ou identités visuelles.

| Référence | Enseignement à retenir |
|---|---|
| Duolingo | Parcours, gamification, progression quotidienne, simplicité pédagogique |
| Chess.com | Richesse fonctionnelle, accessibilité, environnement échiquéen |
| Lichess | Qualité technique, analyse, exploration des positions |
| Chessable | Répétition espacée et mémorisation |
| ChessTempo | Profondeur des exercices et de l'entraînement |
| Brilliant | Pédagogie interactive et apprentissage par l'expérimentation |
| Khan Academy | Organisation des compétences et validation des connaissances |
| Strava | Mesure de progression, objectifs et dimension communautaire |
| Anki | Consolidation des connaissances et gestion de l'oubli |

L'objectif n'est pas d'additionner leurs fonctionnalités, mais de concevoir une expérience cohérente et différenciante.

## 2.2. Les cinq piliers de ChessLab

1. **Explore** : comprendre et explorer les échecs, les ouvertures et les positions.
2. **Learn** : acquérir progressivement des compétences.
3. **Train** : développer des automatismes et renforcer ses connaissances.
4. **Analyze** : comprendre ses parties, ses décisions et ses erreurs.
5. **Master** : mesurer et consolider la maîtrise de ses compétences.

Le coach IA, la personnalisation et la gamification doivent être transversaux à ces cinq piliers.

## 2.3. Ce que ChessLab ne doit pas devenir

ChessLab ne doit pas être :

- Une simple bibliothèque de cours.
- Un générateur de puzzles.
- Une interface supplémentaire pour Stockfish.
- Un chatbot généraliste spécialisé dans les échecs.
- Une copie de Chess.com.
- Une application principalement fondée sur la mémorisation des ouvertures.
- Un produit où l'utilisateur doit lui-même déterminer ce qu'il devrait travailler.
- Une application privilégiant les récompenses virtuelles au détriment de la progression réelle.
- Une plateforme dont les fonctionnalités sont indépendantes les unes des autres.

Chaque fonctionnalité doit contribuer à la progression globale du joueur.

---

# 3. PRÉSERVATION ET ÉVOLUTION DU PROJET CHESSLAB EXISTANT

Avant toute modification importante, réaliser un audit complet du repository ChessLab existant.

L'audit devra porter sur :

- L'architecture.
- Les technologies utilisées.
- Les fonctionnalités déjà développées.
- Les composants graphiques.
- Le moteur de navigation dans les variantes.
- Le système d'exploration des ouvertures.
- Les sources de données.
- Les statistiques disponibles.
- La structure de la base de données.
- La gestion des utilisateurs.
- Les mécanismes de mémorisation.
- La qualité du code.
- Les tests existants.
- La dette technique.
- Les possibilités de réutilisation.
- Les éventuels problèmes de licence.

Classer les composants existants selon quatre catégories :

1. À conserver.
2. À améliorer.
3. À refactoriser.
4. À remplacer, avec justification.

Il est interdit de repartir systématiquement de zéro.

Le travail déjà réalisé sur ChessLab, particulièrement concernant l'arbre des ouvertures et des variantes, doit être considéré comme un actif potentiel majeur du projet.

Toute refonte destructive devra être justifiée par une analyse technique et fonctionnelle, puis explicitement validée.

---

# 4. PUBLIC CIBLE

L'application doit être conçue pour accueillir progressivement plusieurs catégories de joueurs.

| Segment | Besoin principal |
|---|---|
| Débutants complets | Découvrir les règles et acquérir les premiers automatismes |
| Joueurs occasionnels | Comprendre les principes fondamentaux et éviter les erreurs simples |
| Joueurs intermédiaires | Dépasser les périodes de stagnation |
| Joueurs de club | Structurer leur progression et développer leur compréhension stratégique |
| Joueurs confirmés | Identifier et corriger leurs lacunes spécifiques |
| Joueurs avancés | Affiner leurs décisions, leur calcul et leur préparation |
| Entraîneurs | Disposer d'outils de diagnostic et de suivi pédagogique |
| Clubs et écoles | Organiser des parcours de formation collectifs |

La cible commerciale initiale privilégiée sera constituée des joueurs amateurs souhaitant progresser, notamment ceux situés approximativement entre 800 et 1 800 de classement en ligne.

Cette cible constitue une hypothèse initiale à valider.

Le produit devra néanmoins être conçu dès son origine pour permettre l'intégration de contenus destinés aux débutants complets et aux joueurs avancés.

Aucun classement Chess.com, Lichess ou FIDE ne devra être considéré comme directement interchangeable.

---

# 5. CONSTRUIRE UN SYSTÈME D'INTELLIGENCE ÉCHIQUÉENNE

Le principal actif intellectuel de ChessLab doit être son référentiel de compétences.

Il doit être possible de décomposer l'expertise échiquéenne en connaissances, compétences, micro-compétences, automatismes, capacités de raisonnement et comportements observables.

## 5.1. Les grandes familles de compétences

Le référentiel devra au minimum couvrir les 18 familles suivantes.

| ID | Famille | Objectif |
|---|---|---|
| F01 | Fondamentaux | Comprendre les règles et les principes du jeu |
| F02 | Vision et perception | Voir rapidement les relations échiquéennes |
| F03 | Tactique | Identifier et exploiter les opportunités tactiques |
| F04 | Calcul et visualisation | Anticiper correctement les variantes |
| F05 | Processus de réflexion | Organiser sa prise de décision |
| F06 | Évaluation | Comprendre les caractéristiques d'une position |
| F07 | Stratégie positionnelle | Exploiter les avantages positionnels |
| F08 | Structures de pions | Comprendre les plans liés aux structures |
| F09 | Planification | Construire et adapter un plan |
| F10 | Anticipation et prophylaxie | Comprendre et limiter les intentions adverses |
| F11 | Attaque et initiative | Créer et maintenir une pression |
| F12 | Défense | Neutraliser les dangers et créer du contre-jeu |
| F13 | Ouvertures | Comprendre et maîtriser les débuts de partie |
| F14 | Finales | Maîtriser les positions de fin de partie |
| F15 | Conversion | Transformer un avantage en victoire |
| F16 | Intelligence compétitive | Gérer le temps, le risque et la psychologie |
| F17 | Culture échiquéenne | Apprendre à partir des grandes parties |
| F18 | Méthodologie d'entraînement | Apprendre à apprendre efficacement |

## 5.2. Dimensionnement cible

À terme, viser un référentiel suffisamment profond pour atteindre les ordres de grandeur suivants :

- 18 grandes familles.
- Environ 80 domaines d'apprentissage.
- 400 compétences individuelles.
- 1 500 micro-compétences et automatismes.
- 800 leçons interactives.
- 10 000 situations pédagogiques.
- 50 000 exercices ou davantage.
- Plusieurs centaines de parties commentées.

Ces chiffres représentent une ambition de couverture pédagogique et non une obligation de production immédiate.

La pertinence, la cohérence et la qualité des contenus doivent toujours primer sur leur quantité.

## 5.3. Graphe de compétences

Ne pas concevoir le référentiel comme une simple arborescence statique.

Développer un véritable Knowledge Graph capable de représenter les relations entre les compétences.

Une compétence peut :

- Dépendre de plusieurs prérequis.
- Contribuer à plusieurs domaines.
- Être renforcée par plusieurs exercices.
- Être associée à différentes erreurs.
- Être mobilisée dans plusieurs phases de jeu.
- Être acquise à différents degrés de profondeur.
- Être partiellement maîtrisée dans un contexte, mais pas dans un autre.

Par exemple :

Vision des diagonales → Reconnaissance des alignements → Détection des clouages → Identification des défenseurs contraints → Calcul des combinaisons → Exploitation tactique.

Le moteur doit pouvoir remonter dans ce graphe lorsqu'un joueur rencontre une difficulté.

Si un joueur échoue régulièrement sur des combinaisons impliquant un clouage, il faut déterminer si la difficulté provient :

- De la reconnaissance du motif.
- De la perception de l'alignement.
- Du calcul.
- De l'identification des pièces vulnérables.
- De la génération des coups candidats.
- D'une insuffisance de connaissances.

## 5.4. Structure obligatoire d'une compétence

Chaque compétence devra disposer d'un schéma de données formalisé comprenant notamment :

- Identifiant unique.
- Nom.
- Description.
- Famille principale.
- Familles secondaires.
- Niveau de difficulté.
- Prérequis.
- Compétences dépendantes.
- Concepts associés.
- Erreurs caractéristiques.
- Signaux échiquéens observables.
- Contextes d'application.
- Exceptions.
- Leçons associées.
- Exercices associés.
- Positions représentatives.
- Critères de validation.
- Indicateurs de maîtrise.
- Conditions de révision.
- Sources pédagogiques.
- Version du contenu.
- Statut de validation.

---

# 6. LES MONDES DE CHESSLAB

La progression doit s'inspirer des meilleurs jeux de progression et des meilleures applications d'apprentissage.

Cependant, ChessLab ne doit pas imposer un unique parcours linéaire.

L'utilisateur doit pouvoir explorer plusieurs chemins dès son inscription.

La structure devra combiner trois dimensions :

1. Des mondes spécialisés par compétence.
2. Des parcours généralistes par niveau.
3. Des aventures personnalisées construites dynamiquement.

## 6.1. Les mondes spécialisés

Chaque monde représente une grande dimension de l'intelligence échiquéenne.

Les noms suivants constituent des propositions de travail. Ils devront être évalués et éventuellement améliorés par l'Art Director et le Product Designer.

| Monde | Compétence principale |
|---|---|
| The Academy | Fondamentaux |
| The Watchtower | Vision et perception |
| The Arsenal | Tactique |
| The Oracle | Calcul et visualisation |
| The War Room | Processus de réflexion |
| The Observatory | Évaluation des positions |
| The Citadel | Stratégie positionnelle |
| The Kingdom | Structures de pions |
| The Architect | Construction de plans |
| The Shadow | Anticipation et prophylaxie |
| The Vanguard | Attaque et initiative |
| The Fortress | Défense |
| The Library | Ouvertures |
| The Last Stand | Finales |
| The Conqueror | Conversion des avantages |
| The Arena | Intelligence compétitive |
| The Hall of Legends | Grandes parties |
| The Laboratory | Méthodologie d'entraînement |

Chaque monde doit disposer :

- D'une identité visuelle.
- D'une atmosphère identifiable.
- D'une carte de progression.
- De plusieurs régions ou chapitres.
- De chemins alternatifs.
- De missions.
- De défis.
- De niveaux de difficulté.
- De récompenses.
- D'épreuves de maîtrise.
- D'une progression mesurable.

L'identité graphique doit rester élégante, moderne et adulte. Il ne faut pas transformer l'application en un jeu vidéo médiéval caricatural.

## 6.2. Plusieurs chemins accessibles immédiatement

L'utilisateur doit pouvoir commencer dans le monde de son choix.

Par exemple :

- Un joueur souhaitant améliorer sa tactique peut accéder directement à The Arsenal.
- Un joueur souhaitant maîtriser la défense sicilienne peut accéder à The Library.
- Un joueur perdant régulièrement ses finales peut commencer dans The Last Stand.
- Un joueur souhaitant comprendre pourquoi il ne trouve jamais de bon plan peut rejoindre The Architect.

Il ne doit pas être obligé de terminer un parcours de plusieurs dizaines d'heures avant de travailler la compétence qui l'intéresse.

Les prérequis pédagogiques doivent être gérés intelligemment.

Si une compétence avancée nécessite une compétence non maîtrisée, proposer :

- Un test de positionnement.
- Une courte remise à niveau.
- Une recommandation de parcours complémentaire.
- Un accès avec accompagnement lorsque cela est pertinent.

Les blocages arbitraires doivent être évités.

## 6.3. Structure interne d'un monde

Chaque monde doit être organisé en plusieurs niveaux.

Exemple : The Arsenal — Tactique.

### Région 1 — Reconnaître les opportunités

- Pièces non protégées.
- Pièces insuffisamment défendues.
- Alignements.
- Rois exposés.
- Défenseurs contraints.

### Région 2 — Les armes fondamentales

- Fourchettes.
- Clouages.
- Enfilades.
- Attaques doubles.
- Attaques à la découverte.

### Région 3 — Les mécanismes complexes

- Déviation.
- Attraction.
- Surcharge.
- Interférence.
- Suppression du défenseur.

### Région 4 — Les combinaisons avancées

- Coups intermédiaires.
- Sacrifices.
- Combinaisons à plusieurs motifs.
- Réseaux de mat.
- Tactique défensive.

### Région 5 — L'intelligence tactique

- Détection des indices tactiques.
- Préparation d'une combinaison.
- Tactiques potentielles.
- Création de vulnérabilités.
- Détection des tactiques adverses.
- Tactiques silencieuses.

Chaque région doit disposer de ses propres branches, leçons, exercices et défis.

## 6.4. Les parcours par niveau

En complément des mondes spécialisés, créer des parcours généralistes.

| Parcours | Niveau indicatif |
|---|---|
| First Moves | Débutant complet |
| The Initiate | Jusqu'à 800 |
| The Apprentice | 800–1 200 |
| The Challenger | 1 200–1 500 |
| The Strategist | 1 500–1 800 |
| The Expert | 1 800–2 000 |
| The Master Path | 2 000–2 200 |
| The Elite Path | Au-delà de 2 200 |

Ces niveaux représentent des objectifs pédagogiques indicatifs.

Ils ne constituent pas une certification officielle ni une équivalence universelle entre systèmes de classement.

Les parcours généralistes doivent sélectionner les compétences pertinentes dans les différents mondes.

Un utilisateur ayant déjà validé une compétence dans un monde spécialisé ne doit pas être obligé de refaire intégralement cette compétence dans un parcours généraliste.

Toute progression doit être synchronisée.

## 6.5. Les aventures personnalisées

Le moteur pédagogique doit être capable de créer automatiquement des parcours temporaires.

Exemples :

- Arrêter de perdre des pièces gratuitement.
- Franchir le palier des 1 500.
- Apprendre à mieux défendre.
- Maîtriser les finales de tours.
- Construire son premier répertoire avec les Blancs.
- Devenir plus dangereux tactiquement.
- Corriger ses erreurs sous pression temporelle.
- Préparer un tournoi dans 30 jours.
- Apprendre à reconnaître les structures de pions.

Ces aventures sont générées à partir des compétences existantes, du profil du joueur et de ses objectifs.

Elles doivent s'intégrer au système général de progression.

## 6.6. Système de synchronisation des parcours

Un même exercice ou une même compétence peut contribuer simultanément :

- À la progression dans un monde.
- À la progression dans un parcours généraliste.
- À un objectif personnel.
- Au diagnostic de maîtrise.
- À une aventure temporaire.
- Au programme quotidien.

L'utilisateur doit avoir la sensation que chaque action contribue à son développement global.

Éviter toute duplication artificielle des contenus.

---

# 7. GAMIFICATION ET ENGAGEMENT

ChessLab doit devenir une application que les utilisateurs ont spontanément envie d'ouvrir chaque jour.

L'engagement doit reposer sur le plaisir d'apprendre, la curiosité, le sentiment de compétence et la visibilité des progrès.

La gamification ne doit jamais dégrader la qualité pédagogique ni utiliser de mécanismes culpabilisants ou manipulateurs.

## 7.1. Mécanismes de progression

Développer progressivement :

- Points d'expérience.
- Niveaux de profil.
- Progression dans les mondes.
- Maîtrise des compétences.
- Récompenses de chapitre.
- Succès.
- Collections.
- Titres.
- Défis quotidiens.
- Défis hebdomadaires.
- Quêtes personnelles.
- Objectifs de saison.
- Séries de jours d'entraînement.
- Épreuves finales.
- Progression entre amis.
- Classements facultatifs.
- Récompenses cosmétiques.

Les points d'expérience, le classement échiquéen et la maîtrise réelle des compétences doivent rester des indicateurs distincts.

Un utilisateur ne doit pas pouvoir être considéré comme expert simplement parce qu'il a accumulé des milliers de points d'expérience.

## 7.2. Les Boss Battles

À la fin d'une région ou d'un monde, proposer une épreuve de synthèse.

Exemples :

- Résoudre plusieurs positions complexes mobilisant différentes tactiques.
- Défendre une position objectivement difficile contre un moteur adapté.
- Convertir un avantage matériel.
- Gagner une finale techniquement gagnante.
- Reconnaître plusieurs structures de pions.
- Affronter un adversaire simulant les réponses fréquentes d'une ouverture.
- Jouer une position sans connaître le thème évalué.

Les Boss Battles doivent mesurer une compétence réelle, et non simplement récompenser le temps passé.

## 7.3. Récompenses significatives

Les récompenses peuvent permettre de débloquer :

- De nouvelles régions.
- Des défis avancés.
- Des parties historiques.
- Des thèmes visuels.
- Des analyses pédagogiques.
- Des avatars.
- Des titres de maîtrise.
- Des collections de positions remarquables.
- Des expériences temporaires.

Les compétences essentielles ne doivent pas être artificiellement verrouillées par des mécanismes de paiement ou de rétention.

## 7.4. Boucle d'engagement

La boucle produit fondamentale doit être :

Découvrir → Apprendre → Expérimenter → Réussir → Consolider → Constater ses progrès → Découvrir un nouveau défi.

Les notifications doivent être configurables.

Prévoir des mécanismes de pause et de reprise permettant à un utilisateur absent plusieurs jours de revenir sans perdre ses acquis ou être culpabilisé.

---

# 8. DIAGNOSTIC INITIAL DU JOUEUR

L'onboarding doit constituer une première démonstration de la valeur du produit.

Il doit être suffisamment rapide pour ne pas générer d'abandon, tout en collectant les informations indispensables.

## 8.1. Informations initiales

Collecter notamment :

- Niveau déclaré.
- Plateforme de jeu habituelle.
- Classement par cadence, si disponible.
- Ancienneté.
- Fréquence de jeu.
- Objectifs.
- Temps disponible pour s'entraîner.
- Compétences que l'utilisateur souhaite développer.
- Ouvertures habituellement jouées.
- Préférences d'apprentissage.
- Éventuelle participation à des compétitions.

Permettre à l'utilisateur de passer certaines étapes.

## 8.2. Importation des parties

Permettre :

- L'import de parties Chess.com.
- L'import de parties Lichess.
- L'import de fichiers PGN.
- L'ajout manuel de parties.
- La synchronisation périodique lorsqu'elle est techniquement autorisée.

Utiliser uniquement les méthodes d'accès officielles et autorisées.

Ne pas demander les mots de passe des comptes Chess.com ou Lichess.

Distinguer un compte réellement authentifié d'un profil public importé par son nom d'utilisateur.

## 8.3. Évaluation diagnostique

Construire un test adaptatif capable d'évaluer :

- La perception.
- La vision tactique.
- Le calcul.
- L'évaluation.
- La stratégie.
- L'anticipation.
- Les finales.
- La défense.
- Les connaissances d'ouverture.
- La prise de décision.

Le test doit adapter progressivement sa difficulté.

Il ne doit pas imposer la même série d'exercices à tous les joueurs.

## 8.4. Profil échiquéen

À l'issue du diagnostic, générer un profil présentant :

- Forces principales.
- Faiblesses principales.
- Niveau estimé par compétence.
- Niveau de confiance des estimations.
- Priorités d'entraînement.
- Types d'erreurs observés.
- Objectifs recommandés.
- Parcours conseillés.
- Estimation du volume d'entraînement nécessaire, lorsque des données suffisantes le permettent.

Ne jamais présenter une estimation incertaine comme un fait établi.

---

# 9. MOTEUR DE DIAGNOSTIC INDIVIDUEL

Le moteur de diagnostic doit constituer l'un des principaux avantages concurrentiels de ChessLab.

Il doit comprendre que le mauvais coup observé est un symptôme, et non nécessairement la cause du problème.

## 9.1. Nomenclature des erreurs

Construire une taxonomie comprenant notamment :

| Erreur observée | Causes potentielles |
|---|---|
| Pièce perdue | Vision, attention, mauvaise évaluation |
| Tactique manquée | Reconnaissance, génération des candidats |
| Calcul incorrect | Visualisation, omission d'une réponse |
| Mauvais échange | Évaluation, incompréhension stratégique |
| Attaque précipitée | Surestimation de l'initiative |
| Menace adverse ignorée | Anticipation, attention |
| Position passive | Planification, activité des pièces |
| Mauvaise finale | Connaissances, technique |
| Avantage non converti | Gestion du contre-jeu |
| Erreur en ouverture | Mémorisation, compréhension, préparation |
| Erreur sous pression | Gestion du temps, automatisation |

Chaque observation devra pouvoir être associée à plusieurs hypothèses.

## 9.2. Pipeline diagnostique

Pour chaque partie analysée :

1. Identifier les moments critiques.
2. Comparer les coups joués aux alternatives pertinentes.
3. Identifier les conséquences du choix.
4. Déterminer les concepts échiquéens mobilisés.
5. Formuler plusieurs hypothèses de causes.
6. Rechercher des erreurs similaires dans l'historique.
7. Évaluer la confiance du diagnostic.
8. Proposer des exercices permettant de confirmer les hypothèses.
9. Actualiser le profil du joueur.
10. Adapter son programme d'entraînement.

## 9.3. Différencier observation et hypothèse

Le moteur doit distinguer :

- Les faits vérifiés par un moteur ou une règle.
- Les comportements statistiquement observés.
- Les hypothèses relatives au raisonnement.
- Les causes confirmées par un exercice diagnostique ou une réponse de l'utilisateur.

ChessLab ne doit jamais prétendre connaître avec certitude ce que pensait un joueur à partir de son seul historique de coups.

## 9.4. Mémoire pédagogique

Conserver une mémoire structurée comprenant :

- Les compétences étudiées.
- Les erreurs récurrentes.
- Les tentatives d'exercices.
- Les indices utilisés.
- Les temps de réponse.
- Les difficultés rencontrées.
- Les variantes oubliées.
- Les habitudes de jeu.
- Les résultats aux évaluations.
- Les objectifs.
- Les observations du coach.
- Les compétences récemment consolidées.

Cette mémoire doit être exploitable par tous les moteurs de l'application.

---

# 10. L'ENTRAÎNEMENT QUOTIDIEN ADAPTATIF

L'utilisateur doit pouvoir ouvrir l'application et commencer immédiatement une séance pertinente.

Il ne doit pas avoir à réfléchir à ce qu'il devrait travailler aujourd'hui.

## 10.1. Structure d'une séance

Une séance type de 25 minutes pourrait comprendre :

| Activité | Durée indicative |
|---|---:|
| Réactivation des connaissances | 4 min |
| Entraînement des automatismes | 5 min |
| Nouvelle micro-leçon | 5 min |
| Exercices d'application | 6 min |
| Mise en situation réelle | 5 min |

Proposer plusieurs formats :

- Flash : 5 minutes.
- Quick : 10 minutes.
- Standard : 20 minutes.
- Deep Training : 45 minutes.
- Intensive : 60 minutes ou davantage.

## 10.2. Sélection des activités

La sélection doit prendre en considération :

- Le niveau du joueur.
- Ses objectifs.
- Ses faiblesses.
- Ses connaissances récemment étudiées.
- Les connaissances susceptibles d'être oubliées.
- Ses erreurs récentes.
- Le potentiel de transfert en partie.
- L'importance des prérequis.
- Le temps disponible.
- Ses préférences.
- La diversité des activités.
- La difficulté des exercices.
- L'incertitude du diagnostic.

L'algorithme de recommandation devra être explicable et progressivement optimisable.

## 10.3. Programme dynamique

Le programme doit évoluer automatiquement lorsque :

- Le joueur réussit rapidement.
- Le joueur échoue plusieurs fois.
- Une nouvelle partie est analysée.
- Une compétence régresse.
- Une nouvelle faiblesse apparaît.
- L'objectif change.
- Le temps disponible change.

Il doit être possible pour l'utilisateur de comprendre pourquoi une activité lui est recommandée.

---

# 11. STANDARD PÉDAGOGIQUE DES LEÇONS

Chaque leçon doit respecter une structure commune.

## 11.1. Structure obligatoire

1. Objectif pédagogique.
2. Prérequis.
3. Présentation du concept.
4. Explication de son fonctionnement.
5. Signaux permettant de le reconnaître.
6. Première position commentée.
7. Plusieurs exemples progressifs.
8. Contre-exemples.
9. Exceptions.
10. Exercices guidés.
11. Exercices autonomes.
12. Mise en situation sans indication du thème.
13. Automatisme mental à retenir.
14. Évaluation.
15. Planification de la révision.

## 11.2. Principes pédagogiques

Chaque leçon doit :

- Être suffisamment courte pour maintenir l'attention.
- Faire participer activement l'utilisateur.
- Privilégier la compréhension.
- Expliquer pourquoi un principe fonctionne.
- Présenter les circonstances dans lesquelles il ne fonctionne pas.
- Utiliser des positions légalement valides.
- Permettre l'exploration des variantes.
- S'adapter au niveau de l'utilisateur.
- Éviter les explications inutilement abstraites.
- Développer des réflexes transférables en partie réelle.

## 11.3. Les micro-leçons à forte valeur ajoutée

Une attention particulière devra être portée aux connaissances implicites des joueurs expérimentés.

Exemples :

- Une menace peut être utile même lorsqu'elle n'est jamais exécutée.
- Une pièce peut être vulnérable parce qu'elle remplit plusieurs fonctions simultanément.
- Un échange doit être évalué en fonction de la position obtenue.
- Un bon coup peut répondre simultanément à plusieurs besoins.
- Une faiblesse ne doit pas nécessairement être attaquée immédiatement.
- Une pièce passive peut limiter le potentiel de toute une position.
- Il faut distinguer les avantages permanents des avantages temporaires.
- Le meilleur coup pratique n'est pas toujours le premier choix du moteur.
- Un avantage d'espace doit être exploité sans permettre les ruptures libératrices adverses.
- La prophylaxie consiste aussi à empêcher les améliorations futures de l'adversaire.
- Le choix d'une variante peut dépendre de la facilité de jouer les positions obtenues.
- Une position gagnante peut nécessiter de neutraliser le contre-jeu avant de chercher un gain supplémentaire.

Pour chaque micro-leçon, définir précisément :

- Le comportement du joueur débutant.
- Le comportement du joueur expérimenté.
- Les raisons de cette différence.
- Les indices à observer.
- Les exercices permettant de transformer le comportement.
- Les critères de transfert en partie.

---

# 12. MOTEUR D'EXERCICES INTERACTIFS

Les exercices ne doivent pas se limiter à la recherche du meilleur coup.

Créer un Exercise Engine extensible capable de prendre en charge plusieurs familles d'activités.

## 12.1. Familles d'exercices

| Famille | Description |
|---|---|
| Tactical Puzzle | Trouver une combinaison |
| Blind Tactical Detection | Déterminer si une tactique existe réellement |
| Threat Detection | Identifier les menaces adverses |
| Piece Awareness | Identifier les pièces vulnérables |
| Vision Trainer | Percevoir rapidement les relations entre les pièces |
| Pattern Recognition | Reconnaître une configuration |
| Board Memory | Mémoriser une position |
| Calculation Trainer | Calculer une variante |
| Visualization Trainer | Imaginer une position future |
| Candidate Moves | Identifier les coups candidats |
| Position Evaluation | Évaluer une position |
| Strategic Planning | Construire un plan |
| Pawn Structure | Reconnaître et exploiter une structure |
| Exchange Decision | Décider d'un échange |
| Defensive Resource | Trouver une ressource défensive |
| Initiative Trainer | Maintenir ou reprendre l'initiative |
| Prophylaxis Trainer | Anticiper les intentions adverses |
| Error Detection | Identifier une erreur dans un raisonnement |
| Time Pressure | Décider sous contrainte temporelle |
| Opening Recall | Retrouver les coups du répertoire |
| Opening Understanding | Comprendre les plans d'une ouverture |
| Endgame Simulation | Jouer une finale |
| Conversion Challenge | Convertir un avantage |
| Master Game Prediction | Prédire les coups d'une partie commentée |
| Transfer Challenge | Appliquer une compétence dans un contexte nouveau |

## 12.2. Exercices sans indication préalable

Une part importante des exercices doit être réalisée sans annoncer la compétence évaluée.

Dans une véritable partie, personne n'indique au joueur qu'il existe une fourchette, une combinaison gagnante ou une ressource défensive.

Il faut donc pouvoir présenter des positions dans lesquelles :

- Une tactique existe.
- Aucune tactique n'existe.
- Le meilleur choix est stratégique.
- Plusieurs coups sont raisonnables.
- L'objectif est de défendre.
- L'objectif est de simplifier.
- Le joueur doit attendre ou améliorer une pièce.

## 12.3. Exercices de perception

Créer un ensemble d'exercices destinés à améliorer la lecture rapide de l'échiquier.

Exemples :

- Afficher une position pendant quelques secondes puis la masquer.
- Identifier les pièces non protégées.
- Identifier les relations de défense.
- Identifier les cases contrôlées.
- Identifier les alignements significatifs.
- Reconnaître les zones de faiblesse.
- Anticiper les cases accessibles à une pièce.
- Identifier la menace principale.
- Reconstruire les éléments essentiels d'une position.

Éviter de confondre mémoire photographique et compréhension échiquéenne.

## 12.4. Exercices de calcul

Permettre :

- La saisie de variantes.
- La visualisation sans déplacement des pièces.
- Le calcul avec réponses adverses multiples.
- La sélection des coups candidats.
- La comparaison des positions finales.
- L'identification du premier point d'erreur.
- Le calcul à profondeur progressive.
- Les exercices à temps limité.

L'objectif est de développer la qualité et l'efficacité du calcul, et pas uniquement sa profondeur.

## 12.5. Système de feedback

Le feedback doit expliquer :

- Pourquoi le choix est pertinent ou insuffisant.
- Ce que le joueur aurait dû observer.
- Le mécanisme échiquéen concerné.
- La meilleure réponse adverse.
- Les alternatives raisonnables.
- Le réflexe mental à développer.
- La compétence associée.

Les exercices ne doivent pas systématiquement considérer qu'un seul coup est acceptable lorsque plusieurs solutions sont objectivement pertinentes.

---

# 13. CHESSLAB OPENING EXPLORER

Cette fonctionnalité doit reprendre et approfondir l'ambition originelle de ChessLab.

Elle constitue un pilier majeur du produit et doit être accessible indépendamment du parcours pédagogique général.

## 13.1. Objectif

Permettre à un joueur d'explorer toutes les continuations légales d'une position, d'identifier les variantes effectivement jouées, de comprendre leurs implications et de s'entraîner contre les réponses les plus représentatives de son niveau.

ChessLab doit proposer un explorateur d'ouvertures plus orienté apprentissage et préparation pratique qu'un simple tableau de statistiques.

## 13.2. Arbre dynamique des variantes

Depuis la position initiale ou une position donnée, permettre :

- De jouer n'importe quel coup légal.
- D'explorer les réponses adverses.
- D'afficher les variantes existantes.
- D'afficher les coups les plus populaires.
- De développer ou replier les branches.
- De comparer plusieurs continuations.
- De naviguer dans l'historique.
- De revenir à un embranchement.
- De créer une nouvelle variante.
- D'enregistrer une position.
- De retrouver les transpositions.
- D'intégrer une branche à son répertoire.
- De lancer un entraînement depuis n'importe quelle position.

La navigation devra être fluide, même lorsque l'utilisateur explore des variantes profondes.

## 13.3. Différencier les trois catégories de coups

L'explorateur doit distinguer clairement :

1. Tous les coups légalement possibles.
2. Les coups observés dans les bases de parties.
3. Les coups recommandés par l'analyse échiquéenne.

Un coup absent de la base peut être légal et intéressant.

Un coup fréquemment joué peut être mauvais.

Un coup recommandé par Stockfish peut être rarement rencontré en pratique.

Ces trois dimensions ne doivent jamais être confondues.

## 13.4. Statistiques par branche

Pour chaque coup et chaque position, afficher lorsque les données sont disponibles :

- Notation du coup.
- Nom de l'ouverture.
- Code ECO.
- Nombre de parties.
- Fréquence du coup.
- Pourcentage de victoires des Blancs.
- Pourcentage de nulles.
- Pourcentage de victoires des Noirs.
- Performance observée selon une définition documentée.
- Niveau des joueurs.
- Évaluation du moteur.
- Évolution récente de la popularité.
- Principales réponses adverses.
- Plans stratégiques typiques.
- Parties de référence.
- Niveau de confiance statistique.

Le nombre de parties et le dénominateur des fréquences doivent être clairement affichés.

Les statistiques historiques ne doivent pas être présentées comme des probabilités certaines de victoire.

## 13.5. Filtres

Prévoir des filtres par :

- Source de données.
- Niveau de classement.
- Cadence.
- Période.
- Couleur.
- Parties de maîtres.
- Parties amateurs.
- Parties personnelles.
- Parties classées ou non, lorsque disponible.
- Type de répertoire.
- Adversaire spécifique, dans les limites autorisées.

Les tranches de classement doivent correspondre à celles réellement disponibles dans les sources utilisées.

Ne pas prétendre disposer d'un filtre précis si les données sous-jacentes ne permettent qu'une segmentation approximative.

## 13.6. Adaptation au niveau de l'utilisateur

L'explorateur doit proposer automatiquement les statistiques les plus pertinentes pour l'utilisateur.

Un joueur à 1 000 de classement ne rencontre pas nécessairement les mêmes réponses qu'un joueur à 2 200.

L'application doit permettre de répondre à des questions telles que :

- Quelle est la réponse la plus fréquente contre mon ouverture à mon niveau ?
- Quelle variante devrais-je apprendre en premier ?
- Quelles sont les erreurs adverses les plus courantes ?
- Quelles réponses vais-je rencontrer en progressant ?
- Quelle variante est solide mais simple à apprendre ?
- Quel choix présente le meilleur compromis entre qualité théorique et facilité pratique ?
- Quelles lignes de mon répertoire représentent une grande part de mes futures parties ?

## 13.7. Représentation de l'arbre

Prévoir plusieurs modes de visualisation :

- Liste hiérarchique des variantes.
- Arbre graphique interactif.
- Tableau statistique.
- Vue compacte pour mobile.
- Vue répertoire.
- Vue des branches maîtrisées.
- Vue des branches insuffisamment travaillées.

L'utilisateur doit pouvoir afficher un arbre de manière très détaillée, sans que cette profondeur nuise à la lisibilité.

## 13.8. Architecture des positions et transpositions

L'arbre affiché ne doit pas nécessairement correspondre à un arbre physique exhaustif en base de données.

L'espace des parties d'échecs est trop vaste pour matérialiser toutes les séquences possibles.

Utiliser :

- Un graphe de positions.
- Des nœuds identifiant les positions.
- Des arêtes représentant les coups.
- Des statistiques agrégées par position et par contexte.
- Une expansion dynamique des branches.
- Un chargement paresseux.
- Des mécanismes de cache.
- Une gestion explicite des transpositions.

Deux séquences différentes peuvent aboutir à une même position.

L'architecture doit permettre de mutualiser les statistiques et les connaissances associées à cette position tout en conservant l'historique des chemins empruntés.

Les répétitions peuvent introduire des cycles. Ne pas supposer que le graphe échiquéen global est un DAG.

Conserver les informations nécessaires aux règles d'échecs, notamment le trait, les droits de roque, les possibilités de prise en passant, les compteurs et l'historique lorsque celui-ci est pertinent.

## 13.9. Exemple pédagogique illustratif

Considérons un joueur souhaitant apprendre une ouverture avec les Blancs.

Après avoir joué 1. e4, il doit pouvoir visualiser les réponses adverses :

- 1... e5.
- 1... c5.
- 1... e6.
- 1... c6.
- 1... d5.
- Toute autre réponse légale.

Pour chacune, afficher les fréquences correspondant au niveau et à la cadence sélectionnés.

Le joueur peut ensuite explorer chaque branche.

Il doit pouvoir comparer son avancement dans chacune des variantes, identifier celles qui nécessitent davantage de travail et lancer directement une séance d'entraînement.

Les données réelles doivent être récupérées auprès des sources autorisées. Aucun pourcentage ne doit être inventé.

---

# 14. RÉPERTOIRE PERSONNEL D'OUVERTURES

Permettre à chaque utilisateur de construire un répertoire personnalisé.

## 14.1. Fonctionnalités

- Répertoire avec les Blancs.
- Répertoire avec les Noirs.
- Ajout manuel de variantes.
- Import PGN.
- Export PGN.
- Répertoires multiples.
- Notes personnelles.
- Variantes principales.
- Variantes secondaires.
- Réponses recommandées.
- Historique des modifications.
- Indicateurs de maîtrise.
- Gestion des transpositions.
- Synchronisation avec les parties personnelles.
- Révision espacée.
- Partage facultatif.
- Duplication d'un répertoire.

## 14.2. Générateur intelligent de répertoire

Permettre de construire un répertoire à partir des préférences du joueur :

- Niveau actuel.
- Style de jeu.
- Temps d'étude disponible.
- Préférences tactiques ou positionnelles.
- Goût pour les positions ouvertes ou fermées.
- Tolérance à la complexité théorique.
- Objectifs.
- Ouvertures déjà connues.

Le générateur doit chercher un compromis entre :

- Solidité objective.
- Cohérence des positions obtenues.
- Fréquence des réponses adverses.
- Volume de connaissances nécessaires.
- Difficulté pratique.
- Compatibilité avec les préférences du joueur.

Les recommandations du modèle de langage doivent être validées par des données échiquéennes et des règles explicites.

## 14.3. Mesure de couverture du répertoire

Développer un indicateur permettant d'estimer la proportion des réponses adverses observées pour lesquelles l'utilisateur dispose d'une préparation suffisante.

Cette couverture doit tenir compte :

- Des fréquences conditionnelles des réponses adverses.
- De la profondeur étudiée.
- Des choix retenus dans le répertoire.
- De la maîtrise réelle des variantes.
- De la qualité des données.
- Des réponses rares mais critiques.
- Des transpositions.

La probabilité d'atteindre une branche devra être calculée de manière cohérente avec les probabilités conditionnelles des coups adverses et les choix du répertoire.

Éviter les doubles comptages.

La couverture théorique du répertoire doit être distinguée de sa couverture effectivement maîtrisée.

## 14.4. Priorisation intelligente

Si un utilisateur dispose de peu de temps, l'application doit lui indiquer quelles variantes étudier en priorité.

La priorité ne doit pas dépendre uniquement de la popularité d'une ligne.

Elle doit également tenir compte :

- De la probabilité de rencontre.
- De la maîtrise actuelle.
- Du coût potentiel d'une erreur.
- De la difficulté.
- Du temps nécessaire à l'apprentissage.
- Des prérequis.
- De la fréquence personnelle observée.

---

# 15. SIMULATEUR INTELLIGENT D'OUVERTURES

Développer un moteur d'entraînement permettant de jouer les ouvertures contre un adversaire dont les réponses sont représentatives d'une population donnée.

Cette fonctionnalité doit constituer un élément différenciant majeur.

## 15.1. Modes d'entraînement

### Mode Learn

L'application présente progressivement les coups, les plans et les idées.

### Mode Guided Practice

L'utilisateur doit retrouver les coups avec des indices progressifs.

### Mode Recall

L'utilisateur restitue les coups de son répertoire sans assistance.

### Mode Real Opponent

L'adversaire sélectionne ses réponses à partir des fréquences empiriques observées dans la population choisie.

### Mode Weakness Hunter

L'application privilégie les variantes insuffisamment maîtrisées.

### Mode Trap Defense

L'utilisateur apprend à reconnaître et éviter les pièges.

### Mode Opening Understanding

L'utilisateur doit expliquer les objectifs des coups, les structures et les plans.

### Mode Random Branch

Une branche du répertoire est sélectionnée aléatoirement selon une distribution configurée.

### Mode Critical Lines

Entraînement sur les variantes les plus dangereuses, même lorsqu'elles sont relativement rares.

### Mode Full Game

La partie commence depuis une ouverture choisie et se poursuit au-delà de la théorie.

## 15.2. Distribution des réponses adverses

Proposer plusieurs méthodes de sélection :

- Fréquence réelle.
- Fréquence ajustée au niveau.
- Réponses équilibrées entre les branches.
- Réponses difficiles.
- Réponses sous-maîtrisées.
- Réponses choisies par le moteur.
- Réponses personnelles historiquement rencontrées.

Les distributions doivent être explicites.

Dans le mode réaliste, ne pas sélectionner systématiquement le meilleur coup de Stockfish.

Inversement, dans le mode d'analyse objective, ne pas considérer la popularité comme une preuve de qualité.

## 15.3. Transition vers le milieu de partie

L'apprentissage d'une ouverture ne doit pas s'arrêter à la mémorisation d'une suite de coups.

Pour chaque variante étudiée, enseigner :

- Les structures résultantes.
- Les plans typiques.
- Les ruptures de pions.
- Les cases importantes.
- Les pièces à améliorer.
- Les échanges favorables.
- Les menaces récurrentes.
- Les erreurs fréquentes.
- Les finales susceptibles d'apparaître.

L'utilisateur doit apprendre à jouer la position obtenue.

## 15.4. Intégration avec les mondes

Lorsqu'un joueur étudie une ouverture conduisant régulièrement à une structure particulière, lui recommander les compétences correspondantes dans les autres mondes.

Exemple :

Une variante génère régulièrement un pion dame isolé.

ChessLab doit identifier cette structure et proposer :

- Une leçon sur le pion dame isolé.
- Des exercices de planification.
- Des exercices de rupture centrale.
- Des parties modèles.
- Des exercices de conversion en finale.

Le moteur d'ouvertures et le moteur pédagogique doivent donc fonctionner conjointement.

---

# 16. ANALYSE DES PARTIES PERSONNELLES

L'application doit transformer chaque partie en source de progression.

## 16.1. Analyse générale

Pour chaque partie :

- Rejouer les coups.
- Afficher l'évaluation.
- Identifier les moments critiques.
- Présenter les variantes alternatives.
- Identifier les erreurs tactiques.
- Identifier les erreurs stratégiques potentielles.
- Analyser les ouvertures.
- Détecter les écarts au répertoire.
- Analyser la gestion du temps si les données existent.
- Étudier la conversion des avantages.
- Identifier les compétences mobilisées.

## 16.2. Analyse interactive

Avant de révéler le meilleur coup, proposer à l'utilisateur de :

- Expliquer son intention.
- Rejouer la position.
- Identifier la menace adverse.
- Proposer ses coups candidats.
- Comparer plusieurs plans.
- Évaluer lui-même la position.

## 16.3. Génération d'exercices personnels

À partir d'une erreur, créer un exercice correspondant à la position réelle.

Puis proposer :

1. La position d'origine.
2. Une explication.
3. Un exercice proche.
4. Un exercice présentant le même mécanisme dans un contexte différent.
5. Une révision ultérieure.
6. Une nouvelle mise en situation sans indication du thème.

L'objectif est d'éviter que l'utilisateur mémorise uniquement la correction d'une position particulière.

## 16.4. Analyse des ouvertures personnelles

Produire des statistiques sur :

- Les ouvertures jouées.
- Les variantes rencontrées.
- Les résultats.
- Les écarts au répertoire.
- Les erreurs récurrentes.
- Les positions problématiques.
- Les réponses adverses inattendues.
- Les lignes fréquemment oubliées.
- Les positions nécessitant une préparation.
- La qualité des transitions vers le milieu de partie.

Ces observations doivent alimenter automatiquement le simulateur d'ouvertures et le programme quotidien.

---

# 17. COACH IA PERSONNEL

Le coach IA doit être un entraîneur spécialisé disposant d'une mémoire pédagogique structurée.

Il ne doit pas se comporter comme un chatbot générique auquel on aurait simplement ajouté un prompt sur les échecs.

## 17.1. Modes du coach

| Mode | Mission |
|---|---|
| Teacher | Enseigner les concepts |
| Trainer | Proposer les exercices adaptés |
| Socratic Coach | Faire réfléchir sans révéler immédiatement la réponse |
| Analyst | Analyser les parties |
| Sparring Partner | Reproduire des situations de jeu |
| Examiner | Évaluer les compétences |
| Opening Specialist | Accompagner la construction du répertoire |
| Competition Coach | Préparer les objectifs compétitifs |
| Progress Advisor | Expliquer la progression et les priorités |

Ces modes peuvent partager un même orchestrateur et des outils communs.

Il n'est pas obligatoire de créer un appel LLM distinct pour chaque rôle.

## 17.2. Capacités

Le coach doit pouvoir :

- Consulter les parties de l'utilisateur.
- Consulter son profil.
- Consulter son historique d'apprentissage.
- Comprendre les compétences étudiées.
- Proposer une séance.
- Interroger le joueur.
- Expliquer une position.
- Présenter une variante sur l'échiquier.
- Générer un exercice candidat.
- Recommander un monde.
- Créer une aventure personnalisée.
- Expliquer une erreur.
- Comparer plusieurs plans.
- Adapter son vocabulaire.
- Identifier les incertitudes.
- Expliquer pourquoi une recommandation est proposée.

## 17.3. Mode socratique

Le coach doit fréquemment privilégier les questions guidées.

Exemple :

« Avant de te montrer le meilleur coup, quelle pièce adverse remplit actuellement plusieurs fonctions défensives ? »

Puis :

« Que se passerait-il si cette pièce devait abandonner l'une de ces fonctions ? »

L'objectif est d'amener le joueur à construire lui-même le raisonnement.

## 17.4. Fiabilité échiquéenne

Aucune réponse du LLM ne doit être considérée comme fiable simplement parce qu'elle paraît convaincante.

Le coach doit utiliser des outils spécialisés pour :

- Vérifier la légalité des coups.
- Calculer les variantes.
- Évaluer les positions.
- Identifier les menaces.
- Consulter les statistiques.
- Récupérer les contenus pédagogiques validés.
- Vérifier les finales à l'aide de tablebases lorsque disponibles.

Toute variante produite doit être validée avant d'être présentée.

Le coach doit différencier une interprétation pédagogique d'une conclusion objectivement établie.

## 17.5. Fair-play

Le coach et les moteurs d'analyse doivent être destinés à l'étude, à l'entraînement et à l'analyse après partie.

Ne pas concevoir de mécanisme d'assistance dissimulée pendant des parties classées jouées contre des humains.

---

# 18. RÉPÉTITION ESPACÉE ET MAÎTRISE DES COMPÉTENCES

Créer un système de consolidation des connaissances.

## 18.1. Dimensions de la maîtrise

Distinguer au minimum :

- Exposition au concept.
- Compréhension.
- Réussite guidée.
- Réussite autonome.
- Rapidité de reconnaissance.
- Rétention.
- Généralisation.
- Transfert en partie.
- Maîtrise durable.

## 18.2. États de progression

Une compétence peut être :

- Non étudiée.
- Découverte.
- En acquisition.
- Comprise.
- Appliquée.
- Consolidée.
- Maîtrisée.
- À réviser.

L'état doit pouvoir évoluer dans les deux sens selon les observations.

## 18.3. Algorithmes

Évaluer des approches telles que :

- Répétition espacée de type FSRS.
- Item Response Theory.
- Bayesian Knowledge Tracing.
- Modèles probabilistes de maîtrise.
- Difficulté adaptative.
- Courbes d'oubli.
- Modèles de recommandation contextuelle.

Commencer par une approche robuste, explicable et testable.

N'introduire des modèles complexes que lorsqu'ils apportent un bénéfice démontrable.

## 18.4. Éviter la mémorisation superficielle

La réussite répétée du même puzzle ne doit pas suffire à établir la maîtrise d'une compétence.

Exiger progressivement :

- Des positions différentes.
- Des exercices sans indication.
- Des tests retardés.
- Une application dans plusieurs contextes.
- Une confirmation par les parties personnelles lorsque suffisamment d'observations existent.

---

# 19. MESURE DE LA PROGRESSION

L'Elo est un indicateur important, mais insuffisant.

ChessLab doit produire une mesure multidimensionnelle de la progression.

## 19.1. Indicateurs individuels

Suivre notamment :

- Classement par plateforme et cadence.
- Évolution du classement.
- Compétences maîtrisées.
- Progression par monde.
- Progression par famille.
- Taux de réussite.
- Taux de réussite sans indice.
- Rapidité de reconnaissance.
- Qualité des coups candidats.
- Précision du calcul.
- Erreurs tactiques par opportunité.
- Menaces adverses manquées.
- Qualité des échanges.
- Conversion des positions gagnantes.
- Qualité de défense des positions difficiles.
- Couverture du répertoire.
- Rétention des connaissances.
- Répétition des erreurs déjà étudiées.

## 19.2. Tableau de bord

Présenter :

- Un radar des compétences.
- Une évolution temporelle.
- Des objectifs.
- Des comparaisons avec le profil initial.
- Des observations du coach.
- Les priorités d'amélioration.
- Les progrès significatifs.
- Les points nécessitant une réévaluation.

## 19.3. Rigueur statistique

Ne pas produire de scores arbitraires présentés comme scientifiques.

Chaque indicateur doit disposer :

- D'une définition.
- D'une méthode de calcul.
- D'un nombre d'observations.
- D'un niveau de confiance.
- D'un contexte de comparaison.
- De limites méthodologiques.

L'efficacité pédagogique doit être évaluée en distinguant notamment le niveau des adversaires, les cadences, les changements de comportement et les variations naturelles de performance.

---

# 20. ACADÉMIE ÉCHIQUÉENNE

Créer une bibliothèque pédagogique exhaustive, organisée et recherchable.

Elle devra notamment contenir :

- Les règles.
- Les concepts fondamentaux.
- Les mécanismes tactiques.
- Les méthodes de calcul.
- Les principes stratégiques.
- Les structures de pions.
- Les plans typiques.
- Les ouvertures.
- Les finales.
- Les grandes parties.
- Les méthodes d'entraînement.
- Les connaissances avancées.

Chaque contenu doit être associé au graphe de compétences.

L'utilisateur doit pouvoir rechercher un concept, consulter une leçon et commencer immédiatement un entraînement correspondant.

L'académie doit également alimenter les réponses du coach IA.

---

# 21. ÉTUDE DES GRANDES PARTIES

Construire une bibliothèque de parties remarquables, organisée selon leur intérêt pédagogique.

Ne pas organiser uniquement les parties par joueur ou par date.

Permettre une classification par :

- Concepts.
- Structures.
- Ouvertures.
- Types de finales.
- Erreurs.
- Plans.
- Attaques.
- Techniques défensives.
- Compétences illustrées.
- Niveau recommandé.

Prévoir des parcours inspirés notamment des qualités échiquéennes suivantes :

- Capablanca : coordination et technique.
- Karpov : restriction et domination.
- Tal : initiative et créativité.
- Kasparov : dynamisme et calcul.
- Carlsen : pression pratique et conversion.
- Petrossian : prophylaxie et défense.

Les annotations pédagogiques doivent être originales, autorisées ou correctement licenciées.

Créer des exercices dans lesquels l'utilisateur doit prédire les coups d'une grande partie, puis comparer son raisonnement à celui présenté dans l'analyse.

---

# 22. EXPÉRIENCE UTILISATEUR

ChessLab doit offrir une expérience fluide, élégante, moderne et immédiatement compréhensible.

## 22.1. Navigation principale

Proposition initiale pour l'interface web :

| Page | Mission |
|---|---|
| Home | Programme du jour et synthèse |
| Worlds | Carte des mondes et chemins |
| Training | Entraînement libre ou personnalisé |
| Openings | Explorateur, répertoire et simulateur |
| My Games | Parties et analyses |
| AI Coach | Entraîneur personnel |
| Academy | Bibliothèque pédagogique |
| Progress | Compétences et statistiques |

Sur mobile, simplifier la navigation principale et regrouper les fonctions secondaires.

Ne pas multiplier les menus au détriment de l'accessibilité.

## 22.2. Page d'accueil

Elle doit présenter prioritairement :

- La prochaine action recommandée.
- Le programme quotidien.
- La progression récente.
- Les objectifs.
- Les mondes en cours.
- Une observation du coach.
- Les révisions nécessaires.
- Un accès rapide à l'explorateur.

Un utilisateur doit comprendre en quelques secondes ce qu'il peut faire et pourquoi cela lui sera utile.

## 22.3. Carte des mondes

Créer une interface visuellement immersive.

Permettre :

- La navigation entre les mondes.
- Le zoom sur les régions.
- La visualisation de la progression.
- La découverte des chemins.
- La sélection d'une compétence.
- L'identification des objectifs.
- La visualisation des connexions entre mondes.
- La reprise d'une aventure.

La carte doit également rester utilisable sous une forme simplifiée et accessible.

## 22.4. Échiquier universel

Développer un composant échiquier réutilisable dans l'ensemble du produit.

Il doit gérer :

- Tous les coups légaux.
- Glisser-déposer.
- Sélection par clic.
- Promotion.
- Roque.
- Prise en passant.
- Échec et mat.
- Pat.
- Règles de nullité.
- Orientation.
- Coordonnées.
- Flèches.
- Surlignage.
- Navigation historique.
- Variantes.
- Annotations.
- Animations.
- Mode lecture seule.
- Mode exercice.
- Mode analyse.
- Mode exploration.
- Mode visualisation.
- Mode aveugle ou partiellement masqué.

Le moteur de règles doit rester indépendant de l'interface graphique.

## 22.5. Direction artistique

L'application doit se situer entre :

- Le raffinement intellectuel des échecs.
- La simplicité des meilleures applications grand public.
- Le plaisir visuel d'un parcours de progression.
- Le sérieux d'un outil d'entraînement performant.

Éviter :

- Les interfaces génériques d'outils SaaS.
- L'esthétique excessivement enfantine.
- Les univers médiévaux caricaturaux.
- Les effets visuels inutiles.
- Les tableaux de bord surchargés.
- Les couleurs agressives.
- Les animations nuisant à la concentration.

Définir un Design System complet comprenant :

- Typographies.
- Palette.
- Iconographie.
- Espacements.
- Composants.
- Illustrations.
- États interactifs.
- Animations.
- Accessibilité.
- Thèmes clair et sombre.
- Déclinaisons mobiles.

---

# 23. ARCHITECTURE TECHNIQUE GÉNÉRALE

L'architecture doit privilégier la modularité, la fiabilité, la maintenabilité et la maîtrise des coûts.

## 23.1. Moteurs spécialisés

| Moteur | Responsabilité |
|---|---|
| Chess Rules Engine | Règles et légalité |
| Chess Analysis Engine | Évaluation et variantes |
| Opening Explorer Engine | Positions et statistiques |
| Repertoire Engine | Répertoires et couverture |
| Opening Simulation Engine | Simulation des réponses |
| Skill Graph Engine | Référentiel de compétences |
| Diagnostic Engine | Identification des lacunes |
| Exercise Engine | Exécution des activités |
| Content Engine | Contenus pédagogiques |
| Learning Engine | Recommandations |
| Memory Engine | Répétition espacée |
| Progress Engine | Mesure des acquis |
| Gamification Engine | Mondes, quêtes et récompenses |
| AI Coach Engine | Interaction pédagogique |
| Data Ingestion Engine | Importation des données |
| Validation Engine | Contrôle des contenus |
| Analytics Engine | Mesure produit |

Chaque moteur doit disposer de responsabilités explicites et d'interfaces documentées.

## 23.2. Architecture initiale

Privilégier un monolithe modulaire bien structuré, accompagné de workers spécialisés lorsque nécessaire.

Ne pas créer prématurément une architecture distribuée excessivement complexe.

L'application doit pouvoir évoluer ultérieurement vers des services indépendants lorsque la charge ou les besoins le justifient.

## 23.3. Stack technique indicative

Sous réserve de l'audit du projet existant, évaluer :

| Composant | Technologie proposée |
|---|---|
| Frontend Web | Next.js / React / TypeScript |
| Application mobile | React Native / Expo |
| Backend | Python / FastAPI |
| Base relationnelle | PostgreSQL |
| Cache et tâches | Redis ou équivalent |
| Analyse échiquéenne | Stockfish |
| Règles côté serveur | Bibliothèque échiquéenne éprouvée |
| Règles côté client | Bibliothèque échiquéenne éprouvée |
| Stockage objet | S3-compatible |
| Données analytiques | Parquet et DuckDB, selon les besoins |
| LLM | Architecture multi-provider |
| Observabilité | OpenTelemetry et outils associés |
| Infrastructure | Docker et services cloud adaptés |

Ces technologies constituent des propositions.

L'agent de développement doit vérifier leur compatibilité, leurs licences, leurs versions et leur pertinence avant toute adoption.

Éviter d'imposer une migration si les fondations existantes sont satisfaisantes.

---

# 24. ARCHITECTURE DES DONNÉES

Définir une architecture de données suffisamment structurée pour alimenter les différents moteurs.

## 24.1. Principales entités

### Utilisateurs

- users
- user_profiles
- user_preferences
- user_goals
- linked_accounts
- user_ratings

### Parties

- games
- game_moves
- game_positions
- game_analyses
- critical_moments
- game_errors

### Ouvertures

- openings
- positions
- position_edges
- opening_paths
- opening_statistics
- repertoires
- repertoire_lines
- repertoire_moves
- opening_training_attempts

### Pédagogie

- skill_families
- skill_domains
- skills
- micro_skills
- skill_dependencies
- concepts
- lessons
- lesson_steps
- exercises
- exercise_versions
- exercise_solutions
- exercise_skills
- educational_sources

### Apprentissage

- user_skill_states
- user_skill_evidence
- diagnostic_observations
- diagnostic_hypotheses
- exercise_attempts
- learning_sessions
- review_schedules
- learning_recommendations

### Gamification

- worlds
- regions
- learning_paths
- path_nodes
- missions
- quests
- achievements
- rewards
- user_progress
- boss_battles

### Intelligence artificielle

- coach_conversations
- coach_observations
- coach_memories
- llm_requests
- model_evaluations
- validation_reports

Les noms et la granularité définitive devront être précisés dans les documents d'architecture.

## 24.2. Principes

- Identifiants stables.
- Versionnement des contenus.
- Traçabilité.
- Historisation des observations.
- Intégrité référentielle.
- Migrations testées.
- Déduplication.
- Séparation entre données personnelles et données agrégées.
- Contrôle des accès.
- Reproductibilité des analyses.
- Gestion des suppressions.
- Indexation adaptée aux volumes.

---

# 25. SOURCES DE DONNÉES

Identifier et exploiter des sources fiables, compatibles avec une utilisation commerciale.

## 25.1. Sources potentielles

### Lichess

- Parties.
- Statistiques d'ouvertures.
- Puzzles.
- Évaluations de positions.
- Nomenclature des ouvertures.

Documentation :

- https://lichess.org/api
- https://database.lichess.org/
- https://github.com/lichess-org/lila-openingexplorer
- https://github.com/lichess-org/chess-openings

### Chess.com

- Informations publiques des profils.
- Classements.
- Archives de parties publiques.

Documentation :

- https://www.chess.com/news/view/published-data-api

### Stockfish

- Analyse des positions.
- Évaluations.
- Variantes.
- Comparaison de coups.

Documentation :

- https://github.com/official-stockfish/Stockfish

### Tablebases

- Évaluation exacte des finales couvertes.
- Validation de certains exercices techniques.

### Autres sources

- Parties historiques légalement exploitables.
- Contenus pédagogiques originaux.
- Contributions d'entraîneurs.
- Positions générées et validées.
- Parties personnelles des utilisateurs.

## 25.2. Stratégie d'utilisation

Pour le MVP, privilégier les sources externes officielles et les sous-ensembles de données nécessaires.

Ne pas télécharger ni indexer l'ensemble des parties disponibles sans justification économique et technique.

Mettre progressivement en place :

- Cache local.
- Agrégations ciblées.
- Pipelines d'ingestion.
- Calculs statistiques reproductibles.
- Versions des datasets.
- Index spécialisés.
- Stratégie de rafraîchissement.
- Gestion des limites d'API.

## 25.3. Licences

Documenter précisément :

- Les licences des datasets.
- Les droits de redistribution.
- Les droits d'utilisation commerciale.
- Les conditions des API.
- Les obligations d'attribution.
- Les licences des bibliothèques.
- Les droits sur les annotations.
- Les obligations liées à la distribution de Stockfish sous GPL.

Ne pas supposer que l'accessibilité publique d'une donnée autorise automatiquement toute forme d'exploitation commerciale.

---

# 26. ARCHITECTURE INTELLIGENCE ARTIFICIELLE

L'intelligence du produit ne doit pas reposer exclusivement sur les modèles de langage.

## 26.1. Séparation des responsabilités

### Moteurs déterministes

Responsables des règles, de la légalité, des calculs et des validations.

### Moteurs échiquéens

Responsables des évaluations et de l'analyse des variantes.

### Moteurs statistiques

Responsables de la mesure de maîtrise, de l'analyse des comportements et de la personnalisation.

### Knowledge Graph

Responsable des relations pédagogiques et des prérequis.

### LLM

Responsables de la communication, des explications, de la reformulation, des hypothèses et du dialogue.

## 26.2. Multi-provider

Prévoir une couche d'abstraction permettant de sélectionner différents fournisseurs de modèles.

Le choix du modèle doit dépendre :

- De la complexité.
- Du niveau de fiabilité requis.
- Du coût.
- De la latence.
- De la confidentialité.
- Du volume de contexte.
- Des outils nécessaires.

Évaluer les modèles sur un benchmark spécifique à ChessLab.

Ne pas sélectionner un modèle uniquement sur la base de sa réputation générale.

## 26.3. Structured Outputs

Les réponses intermédiaires des agents doivent utiliser des formats structurés et validables.

Par exemple, une hypothèse diagnostique doit comprendre :

- Identifiant de la position.
- Erreur observée.
- Compétences potentiellement concernées.
- Éléments de preuve.
- Hypothèses alternatives.
- Niveau de confiance.
- Exercices de confirmation.
- Justification pédagogique.

## 26.4. RAG pédagogique

Permettre aux modèles d'interroger :

- Le référentiel de compétences.
- Les leçons validées.
- Les positions commentées.
- Les parties historiques.
- Les données d'ouverture.
- Le profil individuel.

Le RAG doit utiliser des contenus versionnés et conserver leurs références.

## 26.5. Optimisation des coûts

Mettre en place :

- Cache des analyses.
- Réutilisation des contenus validés.
- Analyse asynchrone par workers.
- Routage vers des modèles adaptés.
- Budgets par utilisateur.
- Budgets par fonctionnalité.
- Limitation des contextes.
- Mesure des coûts.
- Traitements par lots.
- Mécanismes de repli.

Les fonctionnalités fondamentales ne doivent pas devenir inutilisables lorsqu'un fournisseur LLM est temporairement indisponible.

---

# 27. USINE À CONTENUS PÉDAGOGIQUES

Pour atteindre l'ambition de couverture, construire une véritable Content Factory.

Il ne doit pas être nécessaire de développer manuellement chaque nouvelle leçon dans le code de l'application.

## 27.1. Pipeline de création

1. Identifier une compétence insuffisamment couverte.
2. Définir les objectifs pédagogiques.
3. Rechercher des positions pertinentes.
4. Produire un plan de leçon.
5. Générer les explications.
6. Produire les exercices.
7. Vérifier les positions et les variantes.
8. Évaluer la difficulté.
9. Vérifier la cohérence pédagogique.
10. Identifier les ambiguïtés.
11. Effectuer une revue indépendante.
12. Soumettre à validation humaine lorsque nécessaire.
13. Publier une version.
14. Mesurer les résultats des utilisateurs.
15. Améliorer le contenu.

## 27.2. Rôles spécialisés

Prévoir notamment :

- Chess Curriculum Agent.
- Chess Research Agent.
- Lesson Designer Agent.
- Exercise Designer Agent.
- Chess Validation Agent.
- Pedagogical Critic Agent.
- Difficulty Calibration Agent.
- Content Editor Agent.
- Localization Agent.
- Quality Assurance Agent.

Les agents de création et de validation doivent être indépendants dans leurs responsabilités.

## 27.3. Interface d'administration

Créer un outil interne permettant :

- De créer une compétence.
- De modifier les prérequis.
- De créer un monde.
- De construire un parcours.
- De rédiger une leçon.
- D'ajouter un exercice.
- De tester une position.
- De visualiser les variantes.
- De consulter les rapports de validation.
- De publier une version.
- De désactiver un contenu.
- D'analyser les taux de réussite.
- De corriger une erreur signalée.

Le système doit permettre à un entraîneur non développeur de contribuer au contenu.

---

# 28. VALIDATION ET QUALITÉ ÉCHIQUÉENNE

La fiabilité des contenus est une exigence fondamentale.

Une application d'apprentissage qui enseigne des variantes incorrectes ou des concepts mal expliqués détruit sa crédibilité.

## 28.1. Contrôles automatiques

Vérifier :

- La validité des FEN.
- La légalité des coups.
- Les séquences PGN.
- Les promotions.
- Les prises en passant.
- Les droits de roque.
- Les mats.
- Les pats.
- Les solutions des exercices.
- Les alternatives acceptables.
- Les évaluations.
- La cohérence du trait.
- L'orientation des positions.
- Les transpositions.
- Les répétitions.
- Les statistiques.
- Les éventuelles contradictions pédagogiques.

## 28.2. Validation humaine

Les exercices et leçons présentant une forte dimension stratégique, des exceptions complexes ou des conclusions subjectives doivent pouvoir faire l'objet d'une revue par un entraîneur qualifié.

Un moteur d'échecs peut confirmer la pertinence objective de certains coups, mais ne suffit pas à démontrer la qualité d'une explication pédagogique.

## 28.3. Niveaux de validation

Chaque contenu doit disposer d'un statut :

- Brouillon.
- Généré.
- Vérifié automatiquement.
- Révisé pédagogiquement.
- Validé.
- Publié.
- À réviser.
- Retiré.

Ne pas publier automatiquement un contenu simplement parce qu'il a été généré sans erreur technique.

---

# 29. SÉCURITÉ, CONFIDENTIALITÉ ET CONFORMITÉ

Concevoir ChessLab conformément aux bonnes pratiques de sécurité et aux obligations applicables.

Prévoir :

- Authentification sécurisée.
- Contrôle des accès.
- Gestion des permissions.
- Protection des secrets.
- Chiffrement adapté.
- Protection des API.
- Limitation des requêtes.
- Validation des entrées.
- Protection contre les injections.
- Isolation des processus de calcul.
- Journalisation.
- Sauvegardes.
- Plan de restauration.
- Export des données.
- Suppression du compte.
- Gestion des consentements.
- Minimisation des données personnelles.
- Politique de rétention.
- Gestion des prestataires IA.
- Protection contre les accès inter-utilisateurs.

Tenir compte du fait que les applications d'échecs peuvent être utilisées par des mineurs.

Prévoir des protections adaptées, notamment concernant les interactions sociales, les achats, les notifications et la confidentialité.

Ne pas utiliser les données personnelles des utilisateurs pour entraîner des modèles sans base juridique et information appropriées.

---

# 30. MODÈLE ÉCONOMIQUE

Privilégier un modèle freemium.

## 30.1. Offre gratuite

Permettre notamment :

- Le diagnostic initial.
- L'accès à plusieurs mondes.
- Un programme quotidien.
- Des exercices.
- Un explorateur d'ouvertures.
- Un répertoire personnel de base.
- Un suivi des progrès.
- Des analyses limitées.

L'offre gratuite doit apporter une réelle valeur.

## 30.2. Offre premium

Fonctionnalités potentielles :

- Tous les mondes et parcours.
- Entraînement adaptatif approfondi.
- Répertoires multiples.
- Simulateur avancé d'ouvertures.
- Analyses approfondies.
- Coach IA étendu.
- Statistiques détaillées.
- Aventures personnalisées.
- Préparation compétitive.

## 30.3. Offre avancée

Envisager une offre supplémentaire destinée aux joueurs les plus engagés.

Fonctionnalités potentielles :

- Analyses plus profondes.
- Préparation de tournois.
- Préparation d'adversaires sur données autorisées.
- Entraînements spécialisés.
- Rapports approfondis.
- Coaching avancé.

Les prix devront être validés par des tests de disposition à payer.

Les hypothèses initiales de 9,99 € et 19,99 € par mois pourront être évaluées, sans les considérer comme définitives.

## 30.4. B2B

Prévoir à terme une offre pour :

- Clubs.
- Écoles.
- Entraîneurs indépendants.
- Académies d'échecs.
- Organisateurs de formations.

L'offre B2B pourra comprendre :

- Gestion des élèves.
- Affectation de parcours.
- Suivi des compétences.
- Création d'exercices.
- Rapports.
- Groupes.
- Défis collectifs.
- Personnalisation des programmes.

---

# 31. BARRIÈRES À L'ENTRÉE ET AVANTAGES CONCURRENTIELS

L'objectif est de construire des actifs technologiques et intellectuels difficiles à reproduire.

## 31.1. Actifs prioritaires

| Actif | Importance stratégique |
|---|---|
| Graphe de compétences | Très élevée |
| Taxonomie des erreurs | Très élevée |
| Moteur de diagnostic | Très élevée |
| Données d'apprentissage longitudinales | Très élevée |
| Base pédagogique validée | Élevée |
| Algorithmes adaptatifs | Élevée |
| Graphe enrichi des ouvertures | Élevée |
| Moteur de simulation par niveau | Élevée |
| Mesure du transfert en partie | Très élevée |
| Expérience de progression | Élevée |
| Marque et communauté | Élevée |
| Interface conversationnelle IA | Faible à modérée isolément |

## 31.2. Boucle de création de valeur

Plus les utilisateurs s'entraînent, plus ChessLab peut recueillir, dans un cadre respectueux de la confidentialité, des observations permettant de :

- Identifier les compétences prédictives de progression.
- Calibrer la difficulté.
- Déterminer les exercices efficaces.
- Améliorer les diagnostics.
- Identifier les parcours pertinents.
- Améliorer la rétention des connaissances.
- Optimiser l'ordre d'apprentissage.

Cette connaissance accumulée doit devenir progressivement un actif propriétaire.

Elle devra faire l'objet d'une validation statistique rigoureuse.

---

# 32. MESURE DE L'EFFICACITÉ DU PRODUIT

L'application doit être capable de démontrer qu'elle aide réellement ses utilisateurs à progresser.

## 32.1. North Star Metric

Définir une métrique centrale représentant la progression pédagogique réelle.

Une hypothèse initiale pourrait être :

**Nombre de compétences durablement acquises et validées par utilisateur actif sur une période donnée.**

Cette métrique devra être complétée par des indicateurs de transfert en partie.

## 32.2. Indicateurs pédagogiques

- Taux de maîtrise.
- Rétention.
- Réussite sur positions inédites.
- Réduction des erreurs récurrentes.
- Amélioration du calcul.
- Amélioration de la couverture du répertoire.
- Transfert en partie.
- Évolution du classement.
- Temps nécessaire à l'acquisition d'une compétence.

## 32.3. Indicateurs produit

- Activation.
- Taux de réalisation du diagnostic.
- Première séance terminée.
- Rétention J1, J7, J30 et J90.
- Utilisateurs actifs.
- Fréquence d'entraînement.
- Taux de complétion des parcours.
- Conversion premium.
- Churn.
- Satisfaction.
- Coûts d'infrastructure.
- Coûts IA.
- Revenus récurrents.

Ne pas optimiser exclusivement le temps passé dans l'application.

## 32.4. Expérimentation

Prévoir un système permettant de comparer :

- Plusieurs formats de leçons.
- Plusieurs méthodes de répétition espacée.
- Plusieurs structures de parcours.
- Plusieurs types d'indices.
- Plusieurs stratégies de recommandation.
- Plusieurs modes de coach.
- Plusieurs mécanismes d'engagement.

L'efficacité pédagogique doit être mesurée autant que la performance commerciale.

---

# 33. ROADMAP DE DÉVELOPPEMENT

Le projet doit être réalisé de manière progressive.

Ne pas tenter de développer simultanément toutes les fonctionnalités dans leur version définitive.

## Phase 0 — Audit et conception

Livrables :

- Audit de ChessLab existant.
- Étude des fonctionnalités réutilisables.
- Analyse concurrentielle.
- Architecture cible.
- Cartographie des utilisateurs.
- Design System.
- Schéma de données.
- Référentiel initial de compétences.
- Documentation des sources.
- Roadmap priorisée.

## Phase 1 — Fondations échiquéennes

Développer ou consolider :

- Échiquier universel.
- Règles.
- FEN et PGN.
- Intégration Stockfish.
- Analyse de positions.
- Importation de parties.
- Architecture des positions.
- Gestion des utilisateurs.
- Tests fondamentaux.

## Phase 2 — Opening Explorer

Développer :

- Arbre dynamique.
- Statistiques.
- Filtres.
- Transpositions.
- Répertoires.
- Mesure de couverture.
- Simulateur d'ouvertures.
- Révisions.
- Analyse des ouvertures personnelles.

## Phase 3 — Learning Engine

Développer :

- Graphe de compétences.
- Leçons interactives.
- Moteur d'exercices.
- États de maîtrise.
- Répétition espacée.
- Programme quotidien.
- Référentiel initial d'environ 100 compétences.

## Phase 4 — Worlds et gamification

Développer :

- Carte des mondes.
- Chemins multiples.
- Parcours généralistes.
- Progression synchronisée.
- Récompenses.
- Quêtes.
- Boss Battles.
- Épreuves de validation.

Commencer par quelques mondes particulièrement pertinents :

- Vision.
- Tactique.
- Calcul.
- Ouvertures.
- Finales.

Ces cinq mondes constituent une proposition de périmètre initial.

## Phase 5 — Diagnostic et coach

Développer :

- Diagnostic initial.
- Analyse des erreurs.
- Hypothèses cognitives.
- Exercices personnalisés.
- Mémoire pédagogique.
- Coach IA.
- Aventures adaptatives.
- Mesure du transfert.

## Phase 6 — MVP commercial

Assembler une expérience complète comprenant :

- Onboarding.
- Diagnostic initial.
- Programme quotidien.
- Plusieurs mondes.
- Explorateur d'ouvertures.
- Répertoire.
- Simulateur.
- Importation des parties.
- Analyse.
- Tableau de progression.
- Coach IA.
- Offre premium initiale.

Le MVP doit démontrer l'intérêt du produit dans son ensemble, et pas seulement la qualité d'un explorateur isolé.

## Phase 7 — Industrialisation

- Extension des mondes.
- Content Factory avancée.
- Application mobile.
- Internationalisation.
- Optimisation des modèles.
- Optimisation des coûts.
- Expérimentations.
- Fonctionnalités sociales.
- Offres clubs et entraîneurs.
- Développement international.

---

# 34. TESTS ET CRITÈRES D'ACCEPTATION

Chaque fonctionnalité doit disposer de tests et de critères d'acceptation explicites.

## 34.1. Tests échiquéens

Tester notamment :

- Toutes les règles du jeu.
- Les positions limites.
- Les promotions.
- Les roques interdits.
- Les prises en passant.
- Les mats.
- Les pats.
- Les répétitions.
- Les variantes invalides.
- Les transpositions.
- Les formats FEN et PGN.

## 34.2. Tests des ouvertures

Vérifier que :

- Tous les coups légaux sont accessibles.
- Les statistiques correspondent à la bonne position.
- Les filtres sont correctement appliqués.
- Les fréquences utilisent le bon dénominateur.
- Les branches absentes ne sont pas assimilées à des coups illégaux.
- Les répertoires sont sauvegardés.
- Les transpositions ne génèrent pas de doubles comptages.
- Le simulateur respecte la distribution choisie.
- Les statistiques manquantes sont explicitement signalées.

## 34.3. Tests pédagogiques

Vérifier que :

- Les compétences sont correctement associées.
- Les prérequis sont cohérents.
- Les exercices correspondent aux compétences.
- Les réponses valides sont acceptées.
- La maîtrise n'est pas attribuée après une unique réussite.
- Les erreurs mettent à jour le programme.
- Les tests sur positions inédites sont correctement séparés des exercices mémorisés.

## 34.4. Tests de progression

Vérifier que :

- Une compétence acquise est synchronisée entre les parcours.
- Les révisions sont correctement planifiées.
- Les récompenses ne sont pas attribuées plusieurs fois.
- Les progrès ne disparaissent pas après une absence.
- Les scores tiennent compte des observations disponibles.
- Les modifications d'un contenu ne corrompent pas les historiques.

## 34.5. Tests IA

Construire un benchmark interne comprenant :

- Positions tactiques.
- Positions stratégiques.
- Questions sur les ouvertures.
- Finales.
- Diagnostics.
- Explications pédagogiques.
- Cas ambigus.
- Informations insuffisantes.
- Variantes illégales.
- Contradictions.
- Tentatives d'injection de prompt.

Mesurer :

- Exactitude.
- Cohérence.
- Qualité pédagogique.
- Conformité aux outils.
- Capacité à reconnaître l'incertitude.
- Coûts.
- Latence.

---

# 35. CRITÈRES D'EXCELLENCE

Chaque décision produit doit pouvoir être évaluée selon la grille suivante.

| Critère | Pondération indicative |
|---|---:|
| Efficacité réelle de l'apprentissage | 20 % |
| Qualité pédagogique | 15 % |
| Précision du diagnostic | 15 % |
| Personnalisation | 10 % |
| Qualité des exercices | 10 % |
| Fiabilité échiquéenne | 10 % |
| Expérience utilisateur | 5 % |
| Engagement durable | 5 % |
| Mesure de la progression | 5 % |
| Qualité du coach IA | 5 % |
| **Total** | **100 %** |

Une fonctionnalité ne doit pas être considérée comme terminée uniquement parce qu'elle fonctionne techniquement.

Elle doit satisfaire les exigences pédagogiques, fonctionnelles et ergonomiques.

---

# 36. ORGANISATION DU REPOSITORY

Créer une organisation claire permettant à plusieurs agents et développeurs d'intervenir sans dégrader la cohérence du projet.

Structure indicative :

    /
      MASTER_SPECIFICATION.md
      README.md
      AGENTS.md
      apps/
        web/
        mobile/
        admin/
      services/
        api/
        workers/
        chess_engine/
      packages/
        chessboard/
        chess_rules/
        design_system/
        shared_types/
        learning/
        gamification/
      data/
        schemas/
        fixtures/
        pipelines/
      content/
        skills/
        worlds/
        lessons/
        exercises/
        openings/
      ai/
        agents/
        prompts/
        tools/
        evaluations/
      tests/
      infrastructure/
      docs/

Cette structure devra être adaptée à l'existant et aux décisions d'architecture.

Ne pas créer de dossiers, services ou abstractions inutiles uniquement pour respecter cet exemple.

---

# 37. DOCUMENTATION OBLIGATOIRE

Maintenir notamment les documents suivants :

    MASTER_SPECIFICATION.md
    PRODUCT_VISION.md
    PRODUCT_ROADMAP.md
    COMPETENCY_FRAMEWORK.md
    LEARNING_ENGINE_SPEC.md
    DIAGNOSTIC_ENGINE_SPEC.md
    WORLDS_AND_GAMIFICATION.md
    OPENING_EXPLORER_SPEC.md
    REPERTOIRE_ENGINE_SPEC.md
    EXERCISE_ENGINE_SPEC.md
    AI_COACH_SPEC.md
    CONTENT_FACTORY_SPEC.md
    DESIGN_SYSTEM.md
    TECHNICAL_ARCHITECTURE.md
    DATA_MODEL.md
    API_SPECIFICATION.md
    SECURITY_AND_PRIVACY.md
    DATA_SOURCES_AND_LICENSES.md
    TESTING_STRATEGY.md
    DEPLOYMENT_GUIDE.md
    BUSINESS_MODEL.md
    CHANGELOG.md
    AGENTS.md

Le présent document constitue la référence fondatrice.

Les documents spécialisés doivent préciser les exigences, et non les contredire.

Toute divergence importante doit être explicitée et soumise à arbitrage.

---

# 38. MÉTHODOLOGIE DE TRAVAIL DES AGENTS DE DÉVELOPPEMENT

Chaque agent intervenant sur ChessLab doit :

1. Lire le présent document.
2. Comprendre la vision produit.
3. Examiner l'architecture existante.
4. Identifier les dépendances.
5. Consulter les spécifications concernées.
6. Proposer une implémentation cohérente.
7. Identifier les risques.
8. Écrire les tests nécessaires.
9. Réaliser les modifications.
10. Vérifier les résultats.
11. Documenter les décisions.
12. Signaler les limites.
13. Actualiser la roadmap si nécessaire.

## 38.1. Règles absolues

- Ne jamais inventer des données statistiques.
- Ne jamais présenter une variante illégale.
- Ne jamais masquer une fonctionnalité incomplète derrière une interface simulée.
- Ne jamais supprimer des fonctionnalités existantes sans justification.
- Ne jamais considérer les réponses d'un LLM comme une vérité échiquéenne.
- Ne jamais exposer de secrets.
- Ne jamais introduire de dépendances sans vérifier leur provenance et leur licence.
- Ne jamais confondre engagement et efficacité pédagogique.
- Ne jamais imposer une complexité architecturale sans bénéfice identifié.
- Ne jamais privilégier la quantité de contenus à leur qualité.
- Ne jamais présenter un diagnostic incertain comme une certitude.

## 38.2. Definition of Done

Une fonctionnalité est terminée lorsque :

- Les exigences fonctionnelles sont respectées.
- Les données réelles sont correctement utilisées.
- Les erreurs sont gérées.
- L'interface est cohérente avec le Design System.
- Les tests passent.
- Les performances sont satisfaisantes.
- Les exigences de sécurité sont respectées.
- La documentation est actualisée.
- Les limites sont connues.
- Les critères pédagogiques sont satisfaits.
- Les fonctionnalités existantes ne sont pas dégradées.

---

# 39. PREMIÈRE MISSION À EXÉCUTER

Ne commence pas immédiatement à coder l'intégralité de ChessLab.

La première mission consiste à transformer ce document fondateur en un plan de réalisation professionnel.

Tu dois produire :

1. Un audit du repository actuel.
2. Une analyse des écarts entre l'existant et la vision cible.
3. Une identification des composants réutilisables.
4. Une architecture technique recommandée.
5. Une architecture des données.
6. Une proposition détaillée de référentiel pédagogique.
7. Une cartographie des mondes et des parcours.
8. Une spécification approfondie de l'Opening Explorer.
9. Une proposition de fonctionnement du moteur adaptatif.
10. Une proposition de fonctionnement du diagnostic.
11. Une cartographie UX complète.
12. Une direction artistique.
13. Une définition précise du MVP.
14. Une roadmap priorisée.
15. Une analyse des dépendances.
16. Une estimation documentée des coûts techniques.
17. Une analyse des risques.
18. Un backlog structuré en Epics, Features et User Stories.
19. Des critères d'acceptation.
20. Une stratégie de tests et de validation.

Identifier les décisions nécessitant une validation du fondateur.

Pour chaque décision importante, présenter :

- Les options.
- Les avantages.
- Les inconvénients.
- Les risques.
- La recommandation.
- Les conséquences sur les développements futurs.

Après validation des fondations, procéder progressivement par fonctionnalités complètes, testables et démontrables.

---

# 40. AMBITION FINALE

ChessLab doit devenir bien davantage qu'une application d'échecs.

Il doit devenir un environnement dans lequel chaque joueur peut :

- Explorer librement ses centres d'intérêt.
- Comprendre ses faiblesses.
- Découvrir de nouvelles dimensions du jeu.
- Développer ses capacités cognitives.
- Construire son répertoire.
- Apprendre à anticiper.
- Acquérir des automatismes.
- Comprendre ses décisions.
- Corriger ses erreurs.
- Mesurer ses progrès.
- Prendre plaisir à apprendre chaque jour.

L'utilisateur doit pouvoir choisir librement entre l'exploration, l'apprentissage guidé, l'entraînement spécialisé et le coaching personnalisé.

L'ensemble de ces expériences doit alimenter un système unique de progression.

À terme, ChessLab doit être capable de répondre à trois questions avec une précision croissante :

**Pourquoi ce joueur ne progresse-t-il pas davantage ?**

**Quelles compétences devrait-il développer en priorité ?**

**Quelle méthode lui permettra de les acquérir efficacement et durablement ?**

La réussite du projet ne se mesurera pas seulement au nombre de fonctionnalités, de leçons, d'exercices ou d'utilisateurs.

Elle se mesurera à la capacité de ChessLab à transformer durablement la manière de penser de ses utilisateurs lorsqu'ils se retrouvent devant un échiquier.

**Build the player, not just the repertoire.**
