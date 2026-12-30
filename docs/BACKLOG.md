# Backlog de réalisation

[Suivi des fonctionnalités](../PLAN.md) · [Conception](README.md) · [Roadmap et dépendances](PRODUCT_ROADMAP.md) · [Catalogue des tests](TESTING_STRATEGY.md)

**Lecture.** Chaque titre E regroupe des récits utilisateur. Chaque ligne associe un besoin à un critère de réception et à ses tests. P0 désigne un invariant ou une dépendance bloquante pour son lot, P1 une fonction nécessaire à la sortie commerciale et P2 une extension ultérieure. Les identifiants restent stables. [PLAN.md](../PLAN.md) suit l’avancement de chaque ligne.

## E01 · Partie fiable et variantes

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 01.1 P0 | Règles | jouer avec les deux orientations | Même ensemble légal au clic, au clavier et au glisser, roque et promotion compris, coup interdit sans mutation. T1 |
| 01.2 P0 | Navigation | explorer deux coups depuis un ancêtre | Retour puis autre coup conservent les deux suites, leurs notes et le bon trait. T2 |
| 01.3 P0 | Historique | distinguer répétition et simple ressemblance | Le cycle A3 est reconnu avec historique, aucune répétition antérieure affirmée depuis le FEN isolé. T1 |
| 01.4 P0 | Moteur | interrompre l'analyse en changeant d'activité | Seule la révision active reçoit les lignes valides. Une panne indique indisponibilité, sans score inventé. T3 |

## E02 · Identité, parties et continuité

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 02.1 P0 | Chargement local | charger une partie ou une FEN particulière | Une erreur indique chemin et demi-coup et laisse la position précédente intacte. Retour PGN depuis un FEN noir correct. T2 |
| 02.2 P0 | Compte et liaison | garder mes données sans confondre mes identités | Invité utilisable, liaison externe révocable, profil public sans droits. Deux comptes sur un appareil restent isolés. S1 |
| 02.3 P0 | Reprise locale | retrouver mon répertoire et mes échéances | Aperçu sans jeton, données comptabilisées, seconde migration identique sans doublon et annulation possible. S2 |
| 02.4 P0 | Parties privées | retrouver une partie sur un autre appareil | Même import dédoublonné, couleur confirmée et occurrence retrouvée. Aucun accès croisé. T2, S1 |

## E03 · Explorer et comprendre les statistiques

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 03.1 P0 | Liste légale | choisir un coup absent de la base | Après e4, 20 réponses accessibles sans réseau. Les coups omis n'affichent pas de zéro indu. O1 |
| 03.2 P0 | Cohortes | comparer deux niveaux et périodes | Affichage des filtres effectifs, aucune addition de cohortes recouvrantes, cas A4 rejeté. O2 |
| 03.3 P0 | Statistiques | comprendre la fréquence et distinguer le moteur | Même n/N dans bulle, tableau et étude, score du bon camp et résidu explicite. O3 |
| 03.4 P1 | Arbre et étude | changer d'ordre de coups et replier les branches | Deux occurrences partagent les statistiques compatibles, retour au même curseur, miroir et navigation mobile préservés. O4 |
| 03.5 P0 | Disponibilité | continuer si la source tarde ou refuse | Les 401, 403, 429, réponses tardives et caches expirés ont chacun un comportement identifiable. O5 |
| 03.6 P1 | Bibliothèque | chercher une ouverture puis marquer une position | Les 34 entrées restent joignables. Racine personnalisée restaurée sans faux nom, filtre et étude conservés. O6 |

## E04 · Répertoire personnel

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 04.1 P0 | Édition et génération | préparer chaque camp sans perdre mes choix | L'ajout d'étude signale les conflits, maintient les notes et n'invente aucune fréquence de préfixe. R1 |
| 04.2 P0 | PGN | importer et réexporter les branches | Les deux chemins A1 se terminent par Bg2. La racine isolée A2 est accessible. Les variantes et commentaires reviennent après relecture. R1 |
| 04.3 P1 | Couverture | voir ce qui est préparé, retenu et inconnu | Les masses totalisent 1 avant arrondi, rappel ≤ préparation, absence de données explicitée. R2 |
| 04.4 P1 | Rappels | réviser une décision dans un autre ordre de coups | Une échéance de décision commune, historique de chemin séparé, effacement ou archivage conforme à l'option choisie. R3 |

## E05 · Simulation et transition

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 05.1 P0 | Adversaire représentatif | jouer les réponses d'une cohorte choisie | Tirage reproductible sur instantané fixé, branche non couverte jouée, résidu traité explicitement. R4 |
| 05.2 P1 | Rappel et guidage | choisir le degré d'aide | Les aides sont inscrites, la répétition prioritaire reste distincte du tirage empirique. R3, L2 |
| 05.3 P1 | Plan | poursuivre après une déviation | Une question de plan renvoie à une fiche validée ou à l'étude libre si elle manque. La position reste identique. R4, L2 |

## E06 · Référentiel et publication

| ID | Feature | Récit utilisateur | Critère d'acceptation et test |
|---|---|---|---|
| 06.1 P0 | Graphe | Comme entraîneur, je veux relier objectifs et prérequis | 100 identifiants uniques, 18 familles, aucun prérequis cyclique et liens secondaires sans double crédit. L1 |
| 06.2 P0 | Édition | Comme auteur, je veux créer une leçon sans toucher au client | Brouillon, essais sur plateau et prévisualisation possibles sans publication. C1 |
| 06.3 P0 | Revue | Comme éditeur, je veux retirer ou corriger un contenu | Publication impossible sans droits, rapport technique et relecture indépendante. La version d'origine des essais reste traçable. C1, L3 |
| 06.4 P1 | Académie | Comme joueur, je veux chercher une idée et pratiquer | Recherche par terme, monde ou ouverture, ressource versionnée puis exercice associé, reprise de la séance. U1 |

## E07 · Expériences pédagogiques

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 07.1 P0 | Exercices | répondre par cases, coups, variantes, plan ou finale | Alternatives documentées acceptées, première divergence expliquée, objectif de finale vérifié, incident non noté. L2 |
| 07.2 P0 | Contrôles aveugles | décider sans connaître le thème | Aucune fuite par titre, flèche, moteur ou texte accessible. Une famille vue ne sert jamais de test inédit. L2 |
| 07.3 P1 | Contenus | travailler plusieurs contextes par compétence | Manifeste de 20 leçons et au moins 240 positions distinctes avec partitions et validations. C1 |
| 07.4 P1 | Retour pédagogique | comprendre pourquoi ma réponse diffère | Montrer signal, défense et autre solution si pertinente. Contestation suspend le verdict litigieux. L2 |

## E08 · Programme et mémoire

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 08.1 P0 | Preuves | distinguer compréhension, rappel et maîtrise | Un premier succès aidé n'accorde aucun acquis durable. Deux tests différés indépendants sont exigés. L3 |
| 08.2 P0 | Échéances | reprendre une révision après absence | Horloge contrôlée, aucune progression de boîte par répétition immédiate, aucune perte due à l'absence. R3 |
| 08.3 P1 | Planification | recevoir une séance expliquée de 5, 10 ou 20 minutes | Somme des durées dans le budget, deux raisons disponibles, alternative possible et recalcul après deux échecs. L4 |
| 08.4 P1 | Suivi | voir les preuves de mon évolution | Courbes avec effectif, contexte et version. Une donnée absente ne devient pas un score nul. L3, D3 |

## E09 · Mondes, chemins et motivation

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 09.1 P1 | Carte | choisir librement entre cinq mondes | Deux régions par monde, vue liste équivalente, le prérequis ouvre une aide facultative. U1 |
| 09.2 P0 | Synchronisation | retrouver mon acquis dans mes deux parcours | Une même tentative actualise toutes les vues compatibles et une seule attribution de récompense survit aux répétitions. L5 |
| 09.3 P1 | Synthèse | tester les acquis sans connaître le motif | Deux mécanismes distincts, bilan par compétence et nouvelle épreuve indépendante après remédiation. L2, L5 |
| 09.4 P1 | Aventure | adapter mon parcours à un problème personnel | L'aventure « pièce en prise » change selon la sonde, conserve les preuves à la sortie et reprend au bon nœud. L4, D2 |

## E10 · Diagnostic et analyse personnelle

| ID | Feature | En tant que joueur, je veux… | Critère d'acceptation et test |
|---|---|---|---|
| 10.1 P1 | Entrée | passer le test ou le reprendre | Accès direct sans Elo, difficulté sensible aux réponses et bilan partiel explicite. D1 |
| 10.2 P0 | Revue | rejouer un moment avant la solution | Bonne partie et bon camp, alternatives vérifiées, aide cachée avant décision, analyse incomplète signalée. D2 |
| 10.3 P0 | Hypothèses | vérifier pourquoi une erreur revient | Au moins deux explications possibles pour un cas ambigu, sonde de réfutation et mise à jour après contradiction. D2 |
| 10.4 P1 | Transfert | voir l'évolution dans mes parties | Exercices personnels exclus des tests inédits, réussites et échecs comptés par occasion comparable. D3 |

## E11 · Coach contrôlé

| ID | Feature | Récit utilisateur | Critère d'acceptation et test |
|---|---|---|---|
| 11.1 P0 | Outils | Comme analyste, je veux retrouver les sources d'une réponse | Aucune variante affichée sans relecture et aucune statistique sans source. I1 |
| 11.2 P1 | Dialogue | Comme joueur, je veux une question adaptée avant correction | Mode socratique sans révélation, renvoi à la preuve et à une activité réellement disponible. I2 |
| 11.3 P0 | Continuité | Comme exploitant, je veux limiter coût et accès | Quota simultané respecté, fournisseur coupé sans interruption du programme, références étrangères refusées. I1, I2 |

## E12 · Mise en service et offre

| ID | Feature | Récit utilisateur | Critère d'acceptation et test |
|---|---|---|---|
| 12.1 P0 | Vie privée | Comme joueur, je veux récupérer et supprimer mes données | Export complet sans secret, accès révoqué et aucune résurrection par un travail ou une restauration. S1, S2 |
| 12.2 P1 | Offre | Comme client, je veux souscrire et revenir au gratuit | Prix explicite, confirmation authentifiée, doublons et événements tardifs sans extension indue, acquis conservés. B1 |
| 12.3 P0 | Exploitation | Comme responsable, je veux pouvoir interrompre une version défectueuse | Retour arrière répété, objectifs de restauration mesurés, sources et notices vérifiées. B2 |
| 12.4 P0 | Qualité | Comme joueur, je veux tout faire sur téléphone et au clavier | Parcours critiques testés à 320 px et sur bureau, aucune action réservée au survol ni au clic droit. U1, U2 |
| 12.5 P1 | Mesure | Comme responsable pédagogique, je veux comparer les résultats | Cohortes reproductibles, absents et effectifs visibles, mesure durable comptée une seule fois. D3, L5 |

## Réserve P2 après preuve du MVP

| Epic et feature | Récit et condition de démarrage | Réception |
|---|---|---|
| E13 Connecteurs | Comme joueur, je veux une synchronisation autorisée après clarification des droits | Révocation effective, imports incrémentaux dédupliqués, aucune collecte de mot de passe |
| E14 Extension pédagogique | Comme entraîneur, je veux ajouter une région ou une langue après mesure du coût éditorial | Correspondances d'objectifs stables, revue locale et épreuves indépendantes |
| E15 Mobile et clubs | Comme élève, je veux retrouver mon parcours sur mobile et choisir ce que voit mon club après qualification des rôles | Reprise hors connexion réconciliée, visibilité testée selon le rôle et la sortie du groupe |
