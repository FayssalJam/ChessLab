# Architecture technique recommandée

[Plan](README.md) · [Audit](AUDIT.md) · [Modèle](DATA_MODEL.md) · [Contrats](API_SPECIFICATION.md)

**Étape 1.8 · disponible en local.** Le [serveur Node et TypeScript](../server/src/main.ts) a son propre [verrou](../server/package-lock.json). Il utilise le serveur HTTP de Node et un [pool PostgreSQL](../server/src/database.ts) limité à cinq connexions, avec deux secondes pour la connexion et cinq secondes par instruction SQL. Les [sondes de santé](API_SPECIFICATION.md#disponible-en-local-depuis-la-15) fonctionnent seules ou avec les [comptes facultatifs](API_SPECIFICATION.md#comptes-locaux-en-16). La [migration sur copie](DATA_MODEL.md#migration-sur-copie-en-15) réutilise le lecteur du client. Le lanceur fonctionne toujours sans API.

Avec le [proxy local](DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local), le [démarrage](../src/start.js) vérifie la session avant de monter les cinq panneaux. Un changement de compte recharge la page et les autres onglets. Chaque module conserve ainsi le même propriétaire pendant sa durée de vie. Le [stockage chiffré](../src/storage.js) garde le contrat synchrone du journal de restauration. Le serveur fournit une clé par compte. Il ne reçoit de données de travail qu’après l’accord du joueur. La [liaison Lichess](../src/lichess.js) éphémère permet aussi de conserver l’usage invité sur site statique.

**Synchronisation.** Le [démarrage](../src/start.js) échange avec le serveur avant de monter les panneaux, puis le navigateur envoie ses changements 1,2 s après la dernière sauvegarde locale. Un verrou partagé ne laisse passer qu’un onglet à la fois. Une panne du service laisse le travail continuer, avec un nouvel essai toutes les 30 s. Le [rapprochement](../src/merge.js) est le même code dans le navigateur et sur le serveur. [Modèle et limites](DATA_MODEL.md#synchronisation-et-bibliothèque-en-17).

**Cible après arbitrage D04.** Garder Vite, l'échiquier, le SVG et le Worker. Introduire progressivement le typage aux frontières. Étendre l'API pour l'identité, les données privées et les opérations devant être vérifiées. Une seconde instance du même code pourra consommer les tâches longues. Le diagramme décrit cette cible.

```mermaid
flowchart TB
  UI["Web • plateau, arbre, parcours"] --> Local["Partie et règles • journal local"]
  Local --> SF["Worker Stockfish WASM"]
  UI --> API["API même origine • sessions et autorisations"]
  API --> Open["Parties, ouvertures et répertoires"]
  API --> Edu["Contenus, preuves, séances et progression"]
  API --> Coach["Coach • outils en lecture"]
  API --> Billing["Abonnements et quotas"]
  Open --> Gateway["Adaptateur Lichess autorisé"]
  Coach --> Provider["Fournisseur IA filtré"]
  Coach --> Edu
  Coach --> Open
  Open --> DB[("PostgreSQL")]
  Edu --> DB
  Billing --> DB
  DB --> Job["Worker • import, contrôle, projections"]
  Job --> Engine["Stockfish isolé, limites CPU et durée"]
  Job --> Obj[("Objets privés • exports éphémères")]
```

## Choix et coût de changement

| Question | Choix proposé | Alternative et condition de réexamen |
|---|---|---|
| Web | JS ESM existant et types progressifs sur contrats, modules purs puis nouveaux écrans. Ne pas réécrire les vues ensemble. | React sur une vue délimitée si l'état partagé reste difficile à tester. Next.js si un besoin réel de rendu serveur se confirme. Préserver une seule instance Chessground. |
| Serveur | Node et TypeScript pour mutualiser règles, modèles et tests. Contrats HTTP indépendants du framework. | Python/FastAPI si l'équipe est déjà Python ou l'analyse le justifie. Coût immédiat de validation croisée des moteurs et notations. |
| Données | PostgreSQL relationnel, arêtes indexées et tâches transactionnelles. Sessions et sauvegardes côté serveur, brouillons locaux limités. | Redis quand la contention mesurée de file ou de cache justifie un opérateur supplémentaire. Parquet/DuckDB uniquement sur agrégats autorisés si les requêtes analytiques perturbent le service. |
| Calcul | WASM pour exploration et jeu local. Processus isolé de référence pour validation éditoriale et résultats sensibles. | Calcul central permanent si les appareils cibles échouent aux mesures de performance, après nouveau budget. |
| Mobile | Web adaptatif et entrée clavier en priorité. | Expo/React Native après étude d'usage hors ligne. Réutiliser contrats et domaine, revalider plateau, stockage et licences pour chaque distribution. |
| Opérations | Livraison reproductible du web et d'une version API/worker, journaux corrélés et métriques minimales. | Conteneurs et OpenTelemetry selon hébergeur et besoin de corrélation. Extraction de services seulement si isolation, volumes ou cycles de livraison divergent. |

Les versions, sources, licences et limites de maintenance du lot 1.5 figurent au [registre](DATA_SOURCES_AND_LICENSES.md#serveur-local). Vérifier ces points, la compatibilité et le coût avant tout ajout.

## Contrats de domaine

Un module possède ses écritures. Les appels internes sont des fonctions typées, même lorsqu'un travail est différé. Les entrées non fiables sont validées à l'exécution.

| Moteur | Entrée → sortie | Garantie |
|---|---|---|
| Règles | racine, chemin UCI → FEN, SAN, coups légaux, statut | Relecture sans DOM, historique disponible explicite |
| Analyse | chemin, profil moteur → PV, score, profondeur, disponibilité | Score blanc typé cp ou mat, toute PV rejouée |
| Explorer | position, cohorte → instantané et résidu | Source, filtres effectifs, version et date attachés |
| Répertoire | version, lot d'éditions → révision et conflits | Aucun écrasement implicite |
| Simulation | décision, politique, référence de distribution → coup ou arrêt | Tirage rejouable, pas de substitution muette |
| Graphe | compétence, contexte → prérequis, dépendants, ressources | Identifiants stables, prérequis testés à la publication |
| Diagnostic | opportunités, essais → hypothèses et sondes | Preuve et inférence distinctes |
| Exercice | version, réponse → verdict, aides, preuve | Juge côté serveur pour crédit synchronisé |
| Contenu | version, sources, revues → manifeste publié | Version immuable, révocable |
| Apprentissage | profil, acquis, budget → activités et raisons | Plan déterministe à entrées et version égales |
| Mémoire | tentative, échéance → prochaine échéance | Horloge injectée, historique conservé |
| Progression | preuves éligibles → état par compétence | Recalcul idempotent, explicable |
| Engagement | franchissement, mission → récompense | Attribution unique, aucun effet sur la maîtrise |
| Coach | intention, références autorisées → réponse contrôlée | Aucun accès direct aux tables ou aux secrets |
| Ingestion | PGN, origine, propriétaire → partie ou erreurs indexées | Limites et déduplication avant transaction |
| Validation | manifeste, moteur, règles → rapport signé par version | Publication indépendante de la génération |
| Mesure | événements minimisés → agrégats de cohorte | Définition, dénominateur, fenêtre et version |

## Flux critiques

**Jouer.** Une seule commande vérifie le coup sur le chemin actif, crée ou retrouve un enfant puis déplace le curseur. L'interface publie une révision de vue. Plateau et liste des coups légaux se mettent à jour immédiatement. Statistiques et analyse portent l'identifiant de vue, la position et le contexte. Un résultat tardif peut enrichir son cache, jamais repeindre une autre vue. Les changements de mode annulent les minuteurs et rendent le Worker disponible. L'exercice aveugle masque aussi les évaluations résiduelles.

**Stockfish local · étape 1.2.** Le [client UCI](../src/engine.js) accepte une recherche à la fois. Après `bestmove`, une nouvelle recherche peut reprendre le même Worker après `isready` et `readyok`. UCI ne donne aucun identifiant de recherche. Une interruption ferme donc le Worker et résout la demande à `null`. Les événements de l’ancien Worker sont ignorés. Une panne rejette la demande et la relance crée un autre Worker.

Le délai de démarrage est de 15 s. En profondeur fixe, chaque nouvelle profondeur valide reporte de 30 s la limite de silence. En temps fixe, la marge est de 5 s après le temps demandé. Chaque variante est rejouée depuis la FEN active avant publication. Les scores exacts sont ramenés au point de vue blanc. Les variantes d’une profondeur ne sont pas complétées avec celles de la précédente. Sans ligne principale valide ou en cas de coup final illégal, l’analyse est indisponible. Le [validateur Node](../scripts/stockfish-worker.mjs) utilise le même protocole. Voir les [preuves T3](TESTING_STRATEGY.md#stockfish-en-local).

**Enregistrer un essai.** En une transaction vérifier l'identité, l'item servi, sa version, la réponse et la clé de répétition. Écrire tentative, preuves, échéance et événement de projection. Mettre à jour l'état utile à la prochaine activité avant de répondre. Les projections différées reprennent par identifiant unique. Après conflit conserver le brouillon, relire et proposer une résolution.

**Analyser.** L'import produit la partie puis un travail borné. Le consommateur réserve avec date limite, limite le nombre d'essais et reprend après expiration du bail. Seuls les échecs transitoires sont repris. Enregistrer partiellement par demi-coup et profil moteur, marquer les trous, ne jamais créer une preuve à partir d'une tâche annulée. Toute suppression invalide les travaux associés avant publication.

## Migration progressive du dépôt

1. Avant extraction, encadrer les fonctions pures et les parcours actuels par les tests de [phase 1](TESTING_STRATEGY.md). Conserver le point d'entrée `src/main.js`.
2. Isoler la session de jeu, les adaptateurs de stockage et les projections de variantes dans `src`. Le SVG consomme une projection, sans connaître le transport.
3. Le serveur isolé de la 1.5 importe directement le lecteur de sauvegardes existant. Le rapprochement est partagé de la même façon depuis la 1.7. Déplacer un module partagé quand il a deux consommateurs réels.
4. Mettre le catalogue versionné sous contrôle de source lors de sa première publication. Un futur éditeur produira le même format.
5. Conserver un interrupteur par parcours migré et un retour à l'ancienne lecture tant que les données ne sont pas réconciliées. Aucun déplacement structurel massif ni suppression dans ce lot.
