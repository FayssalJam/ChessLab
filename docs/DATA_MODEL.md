# Architecture des données et migration

[Plan](README.md) · [Architecture](TECHNICAL_ARCHITECTURE.md) · [Confidentialité](SECURITY_AND_PRIVACY.md)

## Sources locales à préserver

Il n'existe aucune base relationnelle dans la révision auditée. Les clés locales sont partagées par origine du navigateur. Une connexion Lichess ne détermine pas le propriétaire de ces traces.

| Clé | Contenu observé | Traitement proposé |
|---|---|---|
| `cc.settings.v1` | Plages, cadences, couleur, seuil, profondeur, jeton | Liste blanche des préférences, exclure tout jeton de l'export et de la migration |
| `cc.lichess.account`, `cc.oauth.pending` | Profil mis en cache et état PKCE temporaire en session pour la seconde clé | Relier à nouveau à la demande. Aucune preuve d'identité déduite du cache |
| `cc.explorer.cache.v1` | Résultats réduits, datés depuis la 2.1. Au plus 1 200 positions, environ 2 Mo. Les relevés antérieurs restent lisibles, « de date inconnue » | Cache jetable, effacé en premier si le travail du joueur manque de place. Ne pas promouvoir en statistique versionnée |
| `cc.game.v1` | Partie depuis l’étape 1.4, racine FEN, en-têtes, occurrences UCI avec parent et annotations, feuille, curseur, orientation | Rejouer chaque branche et retrouver la feuille avant de placer le curseur |
| `cc.study.v1`, `cc.tab` | Étude sélectionnée, onglet | Brouillons et préférence de reprise, revalider la ligne |
| `cc.repertoire.v1` | Dictionnaire par couleur et quatre champs FEN, choix et réponses | Rejouer chaque arête, retrouver racines et fragments, conserver notes et alternatives. Poids historiques non certifiés |
| `cc.srs.v1` | Couleur et suite UCI → boîte et échéance | Rattacher à un chemin complet validé, sinon signaler orphelin. Crédit de rappel uniquement |
| `cc.exstats.v1` | Identifiant leçon#index ou puzzle, ok, ko, dernier résultat et date | Table de correspondance figée au commit, compteurs historiques sans création de tentatives détaillées |

## Sauvegarde locale de l’étape 1.4

Le [fichier JSON](../README.md#sauvegarder-et-restaurer) de format `ChessLab`, version 1, regroupe uniquement `game`, `repertoire`, `srs`, `study` et `exstats`. Le répertoire, les échéances, l’étude et les compteurs gardent leurs formats existants dans le navigateur. La copie contient du texte privé en clair. Les réglages, l’onglet, le compte Lichess, l’état OAuth et le cache restent hors du fichier. Les évaluations, la revue et les tentatives en cours restent volatiles. Les compteurs ne permettent pas de reconstituer des tentatives détaillées.

Chaque occurrence de la partie désigne un parent antérieur. L’indice 0 représente la racine. Deux chemins transposés gardent leurs propres annotations. Le [lecteur](../src/backup.js) recalcule les positions et les SAN, vérifie le curseur, rejoue les choix du répertoire et contrôle les échéances par chemin. L’aperçu compte séparément les rappels sans ligne actuelle. Ils restent conservés en attendant le traitement de A5.

Le [stockage](../src/local-data.js) compare chaque clé à la valeur lue dans l’onglet avant écriture. Si une valeur a changé ailleurs, l’onglet conserve sa copie en mémoire et demande un rechargement. Ce contrôle ne garantit pas l’exclusion de deux écritures simultanées. Après confirmation d’une restauration, `cc.restore.v1` conserve temporairement les valeurs antérieures des seules clés remplacées. Son retrait valide le lot. Une interruption déclenche le retour aux valeurs précédentes au démarrage suivant. Le journal nécessite de la place supplémentaire. En cas de quota insuffisant, libérer de l’espace et réessayer.

## Migration sur copie en 1.5

La [migration SQL 001](../server/migrations/001_copies.up.sql) crée un schéma dédié `chesslab`. Un verrou transactionnel sérialise les commandes de migration. La table `schema_migrations` enregistre la version installée. Une seconde installation compatible ne modifie rien. Le [retrait](../server/migrations/001_copies.down.sql) verrouille les tables, refuse tout lot restant et s’annule intégralement en cas de dépendance imprévue. Chaque fichier forme un bloc atomique, y compris si le client SQL continue après une erreur.

| Table | Contenu et contraintes |
|---|---|
| `migration_batches` | Un lot par couple propriétaire et espace source. UUID de lot, version du format, date et empreinte SHA-256 du JSON validé. Les clés des objets sont triées pour le calcul, les tableaux conservent leur ordre. |
| `migration_domains` | Cinq lignes par lot complet, une par domaine de la sauvegarde. Le type `json` conserve les en-têtes PGN dans leur ordre et les valeurs nulles. La clé étrangère porte sur le propriétaire **et** le lot. |

L’[outil interne](../server/src/copies.ts) appelle `previewBackup` avant toute écriture. Il rejoue ainsi les variantes et conserve le rapport des échéances orphelines. Les écritures et la comparaison intégrale après relecture se font dans une transaction. Une reprise identique retrouve le même lot et les mêmes compteurs. Si le contenu change pour la même source, l’outil signale un conflit et garde la première copie. Une copie altérée échoue au contrôle d’empreinte. L’annulation vise un seul couple propriétaire et lot, sans toucher à la source.

Les propriétaires de ces lots restent des UUID synthétiques indépendants de la table d’identité. Ces copies en clair servent à l’[essai de réversibilité](TESTING_STRATEGY.md#api-et-migration-sur-copie). Aucune sauvegarde du navigateur n’y est envoyée. La [reprise consentie](#synchronisation-et-bibliothèque-en-17) utilise ses propres tables.

## Comptes et espaces locaux en 1.6

La [migration 002](../server/migrations/002_accounts.up.sql) ajoute `users` et `sessions`. Chaque compte possède un UUID, un identifiant unique normalisé, le sel, la dérivation du mot de passe, une clé locale aléatoire et sa date de création. Chaque session a un UUID public, un propriétaire lié par clé étrangère, une empreinte unique du secret et une expiration. La connexion et le renouvellement sont transactionnels. Le [retrait](../server/migrations/002_accounts.down.sql) refuse un compte ou une session encore présents.

Le mode invité conserve les clés existantes en clair. Pour un compte, [le même adaptateur](../src/storage.js) préfixe chaque clé par `cc.private.v1.<uuid>.` et chiffre sa valeur, y compris le journal, les cinq domaines, les réglages, l’onglet et le cache. Chaque écriture utilise un nouveau nonce de 12 octets, puis stocke le nonce et le texte chiffré authentifié en base64. Les noms de clés et le volume restent visibles. Le surcoût réduit la capacité utile du stockage. Le JSON d’export manuel reste inchangé et en clair.

Une session valide permet de retrouver la clé depuis la base. Perdre le compte, sa clé ou les données du navigateur peut empêcher la reprise. Aucun rapprochement automatique avec l’invité, un nom public ou un lot synthétique. [Essais et limites](TESTING_STRATEGY.md#comptes-et-liaison-lichess).

## Synchronisation et bibliothèque en 1.7

La [migration 003](../server/migrations/003_library.up.sql) ajoute quatre tables liées au compte. Le [retrait](../server/migrations/003_library.down.sql) refuse une partie ou un accord encore présents.

| Table | Contenu |
|---|---|
| `sync_spaces` | Une ligne par compte qui a accepté la synchronisation. Son identifiant aléatoire distingue deux historiques. |
| `sync_documents` | Un contenu et une révision par domaine. |
| `imports` | Une ligne par reprise, avec la source, l’état antérieur et l’état obtenu, pour l’annuler. Refaire la même reprise sans effet nouveau ne crée pas de ligne. |
| `games` | Les parties privées, leur camp et leur révision. `side` vide signifie que le camp n’est pas confirmé. |

**Le navigateur reste la source de travail.** Chaque appareil garde la révision et l’empreinte du dernier contenu commun, ainsi que celles des 200 derniers envois restés sans réponse. Une modification faite d’un seul côté passe. Si les deux côtés ont changé, le joueur choisit. Les données reçues s’appliquent au démarrage de la page ou après **Actualiser**, jamais sous une activité en cours.

**Même partie.** L’empreinte réunit la position de départ, la ligne principale et les en-têtes d’identification (événement, lieu, dates, ronde, joueurs, résultat). Les variantes et les notes n’en font pas partie. Elles s’ajoutent à la partie déjà connue.

**Annulation d’une reprise.** Comparaison entre l’état antérieur, l’état obtenu et l’état actuel. Ce qui a changé depuis reste en place. Une partie reprise puis enregistrée par le joueur reste dans la bibliothèque, comme la partie du compte écartée par la reprise si le plateau ne l’a pas retrouvée.

**Limites**

- Un élément supprimé sur un seul appareil peut revenir lors d’une réunion.
- Deux notes contradictoires sur le même coup laissent une seule version, sans écraser celle déjà enregistrée dans la bibliothèque sans choix du joueur.
- Prolonger la ligne principale d’une partie sans en-têtes crée une seconde entrée dans la bibliothèque.
- Pas de quota par compte ni de suppression de compte, prévus avant l’ouverture au public (6.2).

[Code de rapprochement](../src/merge.js) partagé par le navigateur et le serveur. [Essais](TESTING_STRATEGY.md#synchronisation-et-bibliothèque).

## Modèle logique proposé

UUID stables pour les entités éditables, codes lisibles pour familles et compétences. Horodatage UTC, fuseau utilisateur pour dates de séance. Révision monotone sur objets modifiables. Clés étrangères obligatoires sauf absence documentée. Toute table privée porte le propriétaire, y compris les liens et travaux. Les références privées utilisent des couples (propriétaire, id) afin d'interdire les croisements de comptes.

```mermaid
erDiagram
  USER ||--o{ GAME : importe
  GAME ||--o{ OCCURRENCE : contient
  POSITION ||--o{ OCCURRENCE : situe
  POSITION ||--o{ EDGE : origine
  POSITION ||--o{ EDGE : destination
  EDGE ||--o{ MOVE_STAT : decrit
  SNAPSHOT ||--o{ MOVE_STAT : mesure
  USER ||--o{ REPERTOIRE : possede
  REPERTOIRE ||--o{ CHOICE : prepare
  EDGE ||--o{ CHOICE : identifie
  USER ||--o{ ATTEMPT : repond
  EXERCISE_VERSION ||--o{ ATTEMPT : fixe
  ATTEMPT ||--o{ EVIDENCE : produit
  SKILL ||--o{ EVIDENCE : qualifie
  USER ||--o{ SKILL_STATE : suit
  SKILL ||--o{ SKILL_STATE : projette
  SKILL ||--o{ PATH_NODE : reutilise
  OCCURRENCE ||--o{ OBSERVATION : documente
  OBSERVATION ||--o{ HYPOTHESIS_LINK : soutient
```

| Ensemble et grain | Champs essentiels, contraintes et index de lecture |
|---|---|
| `users, sessions, profiles, preferences, goals, consents` | Compte, session révocable, langue, fuseau, durée, objectif, finalité et version de notice. Isoler identifiants de connexion des faits d'apprentissage. |
| `linked_accounts, ratings` | Source, identifiant externe, statut public ou vérifié, référence de secret isolé, date. Historique par plateforme, cadence, date et caractère provisoire. Un profil observé ne crée aucun droit. |
| `games, game_occurrences` | Source et id externe uniques par propriétaire si disponibles. Sinon empreinte de racine, coups, tags utiles et résultat avec contrôle des doublons ambigus. Occurrence = partie, chemin, parent, ordre, demi-coup, arête entrante, position, FEN complet, pendule facultative. Index partie + chemin + demi-coup. |
| `analyses, critical_moments, observations` | Occurrence, version du moteur et réseau, paramètres, historique pertinent, PV, score typé, état, auteur. Moment lié à l'analyse et à une opportunité, étiquette d'erreur révocable. |
| `positions, edges` | Unicité (variante, normalisation, clé canonique) et (parent, UCI). Destination vérifiée par relecture. Index inverse sur destination. Les cycles sont permis. |
| `openings, opening_paths, bookmarks` | Nomenclature versionnée, ECO facultatif, langue, source, chemin ordonné depuis racine, position terminale et signet privé. Plusieurs noms possibles. |
| `cohorts, snapshots, move_stats` | Filtres canoniques et version, portée publique ou privée, horodatage, position, effectifs W/D/B, unité, couverture de réponse, source. Une ligne par instantané et arête. Index cohorte + position + date décroissante. Nuls SQL distincts de zéro. |
| `repertoires, revisions, lines, choices, training_attempts` | Camp, racine, version, chemin d'arêtes ordonné, choix principal ou secondaire, note, origine, poids de politique explicite, référence d'instantané optionnelle. Au plus un principal par révision, position et contexte. Tentative reliée au tirage et à la version étudiée. |
| `families, domains, skills, micro_skills, skill_edges, concepts` | Affectations multiples par liens, compétence principale, arêtes typées et versionnées. Interdire cycle des prérequis, autoriser renforcement réciproque. Index dans les deux sens. |
| `sources, lessons, lesson_steps, exercises, exercise_versions, solutions, exercise_skills` | Source, droits, état éditorial, langue, version immuable, famille de positions, partition, difficulté, FEN, alternatives et règle de notation. Un rôle principal par item, rôles secondaires explicites. Index compétence + difficulté + partition. |
| `learning_sessions, recommendations, attempts, evidence` | Budget, raisons, version de politique et entrée de calcul. Tentative unique par compte et id client, version de question, première réponse, aides, durée active, résultat et raison. Preuve unique par tentative, compétence et dimension. |
| `skill_states, review_schedules, hypotheses, hypothesis_links` | Projection par compte, compétence et contexte, dernier événement, version. Échéance par cible typée, index compte + échéance. Hypothèses reliées à plusieurs observations ou essais, polarité, confiance et test de réfutation. |
| `worlds, regions, paths, path_nodes, missions, quests, assessments, awards` | Régions et parcours pointent vers les mêmes compétences. Progression dérivée. Récompense unique par compte, règle, version et occurrence métier. |
| `coach_threads, coach_observations, model_calls, model_evaluations, validation_reports` | Fils privés facultatifs, références révocables, modèle, coût, durée, citations, contrôles et version du banc. Aucun prompt personnel dans les métriques. |
| `subscriptions, entitlements, payment_events, jobs, outbox` | Référence prestataire unique d'événement, période, droits et plafond. File avec clé de déduplication, statut, bail et essais. Index statut + date de reprise. |

Les noms désignent des grains logiques. La première migration ne crée que les tables nécessaires au parcours livré. Objets privés pour exports temporaires, pas de dépôt mondial de PGN. Les données personnelles de partie restent hors des statistiques publiques. Une position découverte dans une partie privée ne doit pas devenir interrogeable publiquement par son identifiant.

## Migration réversible par utilisateur

1. Créer une sauvegarde locale exportable sans identifiants secrets. Recenser clés inconnues, lignes, notes, échéances et erreurs, sans mutation. Sur appareil partagé, demander au joueur quelles données lui appartiennent avant tout envoi.
2. Prévisualiser le rapprochement. Rejouer depuis chaque racine avec le trait correct. Grouper les transpositions, conserver le contexte, isoler les fragments sans racine certaine et les coups invalides avec motif. Réserver un traitement aux cycles sans racine détectable.
3. Enregistrer un lot versionné par espace source et empreinte du contenu nettoyé. Réexécuter le même lot doit restituer le même rapport. En cas de conflit, conserver les deux variantes, choisir explicitement la principale.
4. Comparer cardinalités source, importées, dupliquées et mises en attente, puis relecture PGN et échéances. Toute entrée est comptée une seule fois dans le rapport. Interdire la bascule sur perte inexpliquée.
5. Conserver l'original disponible pendant la fenêtre de retour choisie. En cas d'échec, annuler le lot, réactiver la lecture antérieure, préserver les nouvelles écritures par journal de reprise. Effacement local séparé et explicite. Aucun jeton réintroduit.
6. Tester une nouvelle version de notation en reconstruction parallèle. Conserver le verdict original et le nouveau calcul séparément, joindre la version aux courbes. La suppression d'un compte ou d'une partie prime sur le journal et invalide ses projections.

Voir [tests de migration](TESTING_STRATEGY.md) et [guide de déploiement](DEPLOYMENT_GUIDE.md).
