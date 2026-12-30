# Production et validation des contenus

[Plan](README.md) · [Référentiel](COMPETENCY_FRAMEWORK.md) · [Tests](TESTING_STRATEGY.md)

## Dossier éditorial minimal

Un contenu publié possède un identifiant stable, une version, une langue, un auteur, un responsable de revue distinct, un objectif, une preuve de droits, une difficulté provisoire, les liens de compétence et de contexte, des exemples et contre-exemples, la solution avec alternatives, les signaux, les exceptions, la grille de correction et les rapports associés. Utiliser du texte structuré et interdire le HTML libre dans les champs éditables. Le manifeste relie ces objets à l'empreinte du moteur et au jeu de tests utilisés.

## Circuit et responsabilités

| État | Producteur ou contrôleur | Passage autorisé |
|---|---|---|
| Brouillon | Responsable de programme et auteur | Cibler une lacune du graphe, choisir des sources autorisées et formaliser l'objectif |
| Généré, facultatif | Assistant de création | Conserver provenance et paramètres. Aucune publication directe |
| Vérifié automatiquement | Contrôleur distinct de l'auteur | FEN, trait, roques, promotions, prises en passant, PGN, légalité de toutes les branches, mats, pats, répétitions, alternatives, transpositions, cohérence des compteurs et métadonnées |
| Révisé pédagogiquement | Entraîneur indépendant | Résoudre à l'aveugle, tester les réfutations, signaler ambiguïtés et exceptions, revoir difficulté et vocabulaire |
| Validé | Éditeur responsable | Rapports complets, droits, cohérence du graphe, accessibilité et absence de fuite entre partitions |
| Publié | Responsable de publication | Manifeste immuable, diffusion progressive et procédure de retour vérifiée |
| À réviser | Support ou QA | Suspendre les verdicts contestés et attribuer un responsable |
| Retiré | Éditeur | Retirer des plans futurs, conserver l'historique autorisé, proposer un remplaçant |

Une révision de solution ou d'explication invalide les rapports concernés et produit une nouvelle version. L'auteur ne signe pas seul sa publication. Un désaccord stratégique revient à un autre entraîneur. Un contenu retiré pour cause de droits ne reste pas consultable via les anciens liens.

## Budget pédagogique du MVP

Par compétence active, prévoir au minimum 12 positions distinctes réparties entre 4 de démonstration ou entraînement guidé, 3 autonomes, 2 sondes de diagnostic et 3 réservées aux contrôles et à la synthèse. Au moins une opposition vrai/faux motif quand le mécanisme le permet. Les évaluations réservées utilisent des familles disjointes du matériel de pratique et entre elles. Après divulgation ou épuisement, suspendre le statut « inédit » et commander de nouveaux items. Les simples symétries ne gonflent pas l'inventaire.

Vingt leçons × douze positions = **240 positions** à qualifier, sans supposer que les 25 exercices du dépôt sont automatiquement admissibles. Les positions secondaires associées à plusieurs objectifs ne sont comptées qu'une fois pour le volume. Commencer par une leçon témoin, mesurer le temps réel de double revue, recalculer la capacité avant généralisation.

## Outil de contribution

Première version interne, formulaire de fiche, éditeur FEN et arbre navigable, association de compétences, import de source, prévisualisation mobile et clavier, file de rapports, validation par rôle, publication et retrait. Un entraîneur doit pouvoir modifier une explication dans un brouillon sans déployer le client. Ultérieurement, édition des régions et parcours, recherche de lacunes, propositions assistées, localisation et calibration à grande échelle.

Après publication suivre par version les premiers essais, aides, abandons, alternatives contestées et rétention. Priorité immédiate aux erreurs de règles et droits. Comparer les taux avec effectif et difficulté avant révision. Si une correction invalide une note, neutraliser la preuve concernée, recalculer les échéances et informer les joueurs touchés sans sanction.
