# Cartographie UX du web et du mobile

[Plan](README.md) · [Direction artistique](DESIGN_SYSTEM.md) · [Périmètre](PRODUCT_VISION.md)

## Architecture de navigation

Sur ordinateur, la navigation propose huit destinations, accueil compris. Le compte reste accessible en pied de navigation. Les chemins ci-dessous sont des adresses logiques proposées, pas des routes déjà déployées. Le bouton retour restaure le contexte, le filtre et le défilement. Une partie privée ou un jeton ne figure jamais dans un lien public.

| Destination | Écrans et actions principales | Issue et reprise |
|---|---|---|
| Accueil `/` | Prochaine action, durée modifiable, raison, rappels, dernière progression, objectif, monde actif, observation et raccourci direct vers l'arbre | Commencer ou reprendre au dernier item non terminé. Nouveau visiteur → essai immédiat |
| Mondes `/mondes` | Carte ou liste, monde, région, branches, compétence, leçon, mission, synthèse, parcours et aventure | Tester un prérequis, demander de l'aide, entrer librement, retrouver le point de départ |
| Entraînement `/entrainement` | Aujourd'hui, libre, révisions, reconnaissance, puzzles, partie contre moteur, session, bilan | Continuer, revoir, suspendre, changer de format, ajuster la durée |
| Ouvertures `/ouvertures` | Arbre, étude, par niveau, bibliothèque, tableau, position enregistrée, répertoire blanc ou noir, édition, couverture, simulation | Ajouter, comparer, jouer, lancer un rappel ou ouvrir un plan. Revenir au même embranchement |
| Parties `/parties` | Liste privée, saisie, import PGN, aperçu, analyse, scanner et plan, moment critique, carte de décision | Confirmer son camp, rejouer avant affichage, créer un exercice, retrouver la partie |
| Coach `/coach` | Dialogue autonome ou panneau contextuel, question, preuve, variante relue, activité proposée | Passer sur le plateau sans écraser sa partie, revenir à la référence et supprimer le fil |
| Académie `/academie` | Recherche par concept, famille, ouverture et niveau, cours, position commentée, exercice | Retour à la séance. Grandes parties et collections étendues après MVP |
| Progrès `/progres` | Vue temporelle, compétences, radar avec tableau équivalent, révisions, couverture, historique et transfert | Ouvrir la preuve, contester, planifier une sonde ou modifier l'objectif |
| Compte et aide | Connexion, préférences, liaisons, accessibilité, confidentialité, export, restauration, suppression, offre et assistance | Retour à l'intention précédente. Annulation de paiement sans perte de travail |

Sur mobile, barre inférieure **Aujourd'hui · S'entraîner · Ouvertures · Progrès · Plus**. Plus regroupe Mondes, Parties, Coach, Académie et compte. Le monde actif et l'import restent atteignables depuis l'accueil. Lors d'un exercice, réduire la navigation à quitter, consigne, plateau et action suivante, avec confirmation si une réponse serait perdue.

## Parcours essentiels

```mermaid
flowchart LR
  V["Première visite"] --> D["Objectif et durée • facultatifs"]
  V --> O["Ouvertures"]
  D --> T["Sonde ou essai direct"]
  T --> H["Aujourd'hui"]
  H --> S["Séance"]
  H --> G["Partie terminée"]
  G --> J["Rejouer avant correction"]
  J --> Q["Hypothèses et contre-test"]
  Q --> S
  O --> R["Répertoire"]
  R --> M["Simulation"]
  M --> P["Plan de sortie"]
  P --> S
  S --> B["Bilan et révision"]
  B --> U["Test inédit différé"]
  U --> F["Progrès et transfert"]
  F --> H
```

| Situation | Déroulé | Preuve de réussite observable |
|---|---|---|
| Première visite sans compte | Choisir « Essayer 5 min », objectif ou passage direct, activité, correction, proposition de sauvegarde | Aucune autorisation externe requise. Comprendre ce qui restera sur l'appareil |
| Reprise après absence | Bilan court, une priorité, étaler les rappels, conserver ou modifier le temps | Pas de remise à zéro, aucun écran culpabilisant |
| Préparation personnelle | Ouvrir une ligne, ajuster la cohorte, comparer, ajouter, revoir le conflit, simuler, noter un plan | Retour et export des deux branches avec les bonnes notes |
| Après une défaite | Importer, vérifier le camp, choisir un moment, donner son intention, essayer, voir la réponse, tester une cause | Lien entre partie, test et prochaine séance retrouvable dans les deux sens |
| Parcours autonome | Chercher « clouage », consulter la compétence, vérifier un prérequis, s'exercer et revenir au monde | Un seul acquis, visible aussi dans le parcours généraliste |
| Synchronisation | Créer un compte, prévisualiser les données de l'appareil, choisir les fragments, résoudre les doublons | Rapport d'import et restauration sur autre appareil, séparation de deux joueurs |
| Abonnement | Voir ce qui est inclus, tarif et limite, payer sur page hébergée, consulter l'état, résilier | Aucun droit payant avant confirmation serveur. Accès gratuit et export maintenus |
| Suppression | Télécharger si souhaité, visualiser l'impact, confirmer l'identité et la portée, suivre l'effacement | Accès fermé, aucun travail en attente ne recrée le profil |

## États qui changent l'expérience

| État | Affichage et action de récupération |
|---|---|
| Aucune preuve ou aucun PGN | Ne pas tracer un zéro fictif. Expliquer l'utilité d'un premier test et proposer un démarrage |
| En attente de source | Afficher les coups légaux immédiatement, attente localisée et annulable, dernière date connue |
| Hors ligne après chargement | Plateau, contenus présents et calcul local disponibles selon appareil. Indiquer « local » ou « à synchroniser ». Ne pas promettre un redémarrage hors ligne sans cache applicatif |
| Connexion expirée ou débit limité | Distinguer compte ChessLab et liaison externe, reprendre après reconnexion ou à l'heure indiquée |
| Entrée invalide ou quota local plein | Garder le texte et la position précédente, cibler l'erreur, proposer correction ou export |
| Réponse contestée ou analyse partielle | Geler la note concernée, montrer ce qui manque, signaler ou relancer |
| Conflit de version | Montrer les deux choix et leurs notes. Ne pas remplacer un choix personnel en arrière-plan |
| Travail interrompu | Mémoriser l'étape et les aides. Reprendre sans recompter une tentative |
| Catalogue sans contrôle indépendant disponible | Expliquer que la maîtrise reste à vérifier et offrir une pratique séparée |

## Continuité des cinq panneaux

Les intitulés actuels « Ouvertures », « Mon répertoire », « Scanner & Plan », « Cours », « Entraînement » restent trouvables par recherche et raccourcis. Le dernier onglet local se traduit en destination équivalente. Scanner et chargement FEN restent accessibles depuis toute étude. « Jouer depuis ici » crée un contexte réversible. L'espace d'édition interne est séparé du produit joueur et soumis aux rôles de publication.
