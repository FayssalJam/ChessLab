# Contrat HTTP proposé pour le MVP

[Plan](README.md) · [Données](DATA_MODEL.md) · [Sécurité](SECURITY_AND_PRIVACY.md)

## Disponible en local depuis la 1.5

L’[API Node](../server/src/api.ts) écoute uniquement sur `127.0.0.1`. Les deux routes acceptent GET et HEAD. Les réponses JSON portent `Cache-Control: no-store` et un identifiant `X-Request-Id`. HEAD omet le corps.

| Route | Réponse |
|---|---|
| `/v1/health` | 200 avec `{"status":"ok"}` tant que le processus répond, y compris si PostgreSQL est arrêté. |
| `/v1/ready` | 200 avec le même corps si la version 3 du schéma est lisible et ses tables présentes. Sinon 503 avec `code` égal à `DATABASE_UNAVAILABLE`, `retryable` à `true` et `requestId`. |

Une autre méthode sur ces routes donne 405. Sans activation des comptes, toute autre route donne 404. Les sondes ne renvoient aucune information privée. [Lancement et arrêt](DEPLOYMENT_GUIDE.md#api-locale-et-postgresql).

## Comptes locaux en 1.6

[Activer les comptes](DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local) sur une origine explicite. Le [serveur](../server/src/api.ts) requiert `X-ChessLab: 1` et vérifie l’origine exacte de chaque mutation. Il refuse un contexte de requête tiers et ne fournit aucune autorisation CORS. Réponses sans cache. Pas d’identifiant de propriétaire fourni par le client.

| Route | Entrée | Résultat |
|---|---|---|
| POST `/v1/accounts` | JSON avec uniquement `username` et `password` | 201 et nouvelle session, 409 si nom indisponible |
| POST `/v1/sessions` | Même format | 200 et nouvelle session, ancienne session du navigateur révoquée. Erreur 401 commune au nom inconnu et au mauvais mot de passe |
| GET `/v1/me` | Cookie de session | 200 avec `id`, `username`, `sessionId`, `expiresAt` et `localKey` réservée au chiffrement local. 401 en l’absence de session valide |
| DELETE `/v1/sessions/current` | Cookie de session | 204, révocation en base et expiration du cookie, y compris si la session a déjà expiré |

Identifiant de 3 à 32 lettres ASCII, chiffres, tirets ou tirets bas, normalisé en minuscules. Mot de passe de 15 points de code minimum et 256 unités UTF-16 maximum. Corps JSON limité à 4 096 octets. Erreurs 400, 403, 413, 415, 422, 429 avec `Retry-After` ou 503 selon la cause. Les [mesures de sécurité](SECURITY_AND_PRIVACY.md#comptes-et-stockage-local) concernent une instance locale.

La liaison Lichess temporaire passe directement par le navigateur. La liaison par le serveur reste une proposition.

## Synchronisation et bibliothèque en 1.7

Ces routes demandent le cookie de session et l’en-tête `X-ChessLab-Session`, égal au `sessionId` courant. Un onglet resté sur un autre compte reçoit 401 `SESSION_CHANGED`. Le propriétaire vient toujours de la session. Une ressource d’un autre compte répond 404. Un champ inconnu ou absent donne 422.

| Route | Entrée | Résultat |
|---|---|---|
| PUT `/v1/sync` | Aucune | 204. Enregistre l’accord du joueur, sans effet s’il existe déjà |
| POST `/v1/sync` | `space`, `base` (révisions connues), `changes` (domaines modifiés) | 200 avec `space`, `documents` et `conflicts`. Une écriture sur une révision dépassée est refusée et renvoie le contenu en ligne. 409 `SYNC_DISABLED` sans accord |
| DELETE `/v1/sync` | Aucune | 204. Efface la copie en ligne et l’historique de reprise, garde la bibliothèque |
| GET `/v1/me/migrations` | Aucune | Les 20 dernières reprises et leur rapport |
| POST `/v1/me/migrations` | `sourceId`, `side`, `prefer` (`account` ou `device`), `space`, `base`, `file` | 201 avec rapport, 200 et `repeated` si ce contenu a déjà été repris et n’apporte rien de plus. 409 `ACCOUNT_CHANGED` si le compte a changé depuis l’aperçu |
| DELETE `/v1/me/migrations/{id}` | Aucune | 200 avec les nombres d’éléments retirés et conservés |
| GET `/v1/games` | `after` facultatif, égal au `next` reçu | 20 parties au plus, de la plus récente à la plus ancienne, et `next` |
| POST `/v1/games` | `game`, `side` (`w`, `b`, `-` ou `null`) | 201 pour une nouvelle partie, 200 si elle est connue ou complétée. 409 `GAME_DIFFERS` si une annotation contredit la version enregistrée |
| GET, PUT, DELETE `/v1/games/{id}` | PUT avec `game`, `side`, `revision` | Lecture, remplacement choisi ou suppression. 412 `REVISION_CHANGED` si la révision est dépassée, 422 `OTHER_GAME` si la partie n’est pas la même |

L’aperçu d’une reprise est calculé dans le navigateur. **Aucune donnée invitée ne part avant la confirmation.** Le serveur rejoue chaque variante et refait le rapprochement avant d’écrire. Corps limités à 16 Mio pour le travail et 4 Mio pour une partie, 413 au-delà.

## Contrats proposés pour la suite

Proposition JSON sous `/v1`, même origine, dates UTC ISO 8601, coups UCI, SAN calculé, erreurs localisables. L'identité provient de la session. Un invité travaille localement. Un compte connecté peut synchroniser. Pagination par curseur opaque, limite par défaut 20 et plafond 100, ordre stable par date et id.

| Méthode et ressource | Entrée importante | Réponse et condition |
|---|---|---|
| POST `/sessions`, DELETE `/sessions/current` | Preuve d'identité vérifiée, protection de requête | Cookie sécurisé renouvelé, puis révocation et 204 |
| GET/PATCH `/me`, POST `/me/links/lichess` | Objectif, temps, préférences, liaison PKCE séparée | Profil minimisé et redirection autorisée. Un nom public ne suffit pas |
| POST `/games/import` | Fichier PGN de plusieurs parties, camp | 202 et travail, puis occurrences ou erreur avec chemin et demi-coup |
| POST `/games/{id}/analyses`, GET/DELETE `/jobs/{id}` | Profil borné, révision de partie | Progression, couverture, moments, erreurs ou arrêt |
| POST `/explorer/query` | FEN, variante, chemin facultatif, source, filtres, limite | Légaux et photographie cohérente au [format Explorer](OPENING_EXPLORER_SPEC.md). Corps privé hors URL |
| GET/PATCH `/repertoires/{id}`, POST `/repertoires/{id}/imports` | Version attendue, opérations ou PGN | Conflits, aperçu et révision résultante, export PGN par négociation de format |
| POST `/repertoires/{id}/coverage` et `/simulations` | Révision, cohorte, horizon, politique | Masses séparées ou identifiant de simulation et décision à prendre |
| POST `/simulations/{id}/moves` | Numéro de tour, coup | Verdict de rappel, réponse tirée, provenance ou sortie documentée |
| GET `/catalog`, GET `/skills/{id}` | Langue, thème, recherche | Ressources publiées, prérequis, parcours et état privé si identifié |
| POST `/diagnostics`, GET `/diagnostics/{id}` | Objectif et temps facultatifs | Sonde suivante ou synthèse prudente, lacunes non mesurées |
| POST `/learning-sessions`, GET `/learning-sessions/{id}` | Budget, préférences | Plan, raison par bloc, prochaine question sans solution |
| POST `/attempts`, POST `/items/{id}/hints` | Instance servie, réponse ou demande d'aide | Aide inscrite, verdict serveur, explication, échéance et état projeté |
| GET `/progress` | Période, cadence, compétence | Dimensions, observations, confiance, transferts et manquants |
| POST `/coach/turns` | Mode, références accessibles, question bornée | Réponse, citations, validation, coût décompté ou repli |
| POST `/editor/versions/{id}/reviews` et `/editor/versions/{id}/publish` | Rôle, verdict et référence du rapport | Contrôle d'indépendance, manifeste, refus si contrôle manquant |
| POST `/billing/checkout` et `/billing/events` | Offre publiée ou événement prestataire authentifié | Session hébergée ou acquittement idempotent après vérification |
| POST `/me/exports`, DELETE `/me` | Réauthentification pour action sensible | Travail privé suivi, accès révoqué à la suppression, preuve d'achèvement |

## Exemple de contrat, sans statistique simulée

Une seule instance d'item introductif peut être soumise. La solution est celle de `pin#0` du catalogue existant, ici reliée à la version pédagogique proposée. Les identifiants ci-dessous servent au test de contrat.

```json
{
  "attemptId": "test-a1",
  "servedItemId": "test-pin0",
  "contentVersion": 1,
  "answer": { "kind": "move", "uci": "g4g5" },
  "activeMs": 8300
}
```

Si un indice a été délivré, la réponse attendue contient les champs suivants. L'état antérieur est celui d'un premier contact. Le client ne choisit ni son score ni les aides reçues.

```json
{
  "attemptId": "test-a1",
  "verdict": "accepted",
  "assistance": "hint",
  "evidence": [{"skill": "F03.02", "dimension": "guided"}],
  "state": "acquiring",
  "reviewInDays": 1,
  "policyVersion": "learning-v1"
}
```

## Erreurs et concurrence

- Pour création ou commande rejouable, clé `Idempotency-Key` liée au compte, à la route et à la charge normalisée. Même corps → même ressource. Corps différent → 409. Contrainte unique durable sur l'essai, le paiement et la récompense.
- Révision par `ETag` et `If-Match` sur édition. 412 si version différente, 409 si conflit de branche. Une réponse perdue ne doit pas engendrer une deuxième écriture.
- 400 syntaxe, 401 session ChessLab expirée, 403 rôle insuffisant, 404 ressource privée inaccessible, 413 volume dépassé, 422 contenu invalide, 429 temporisation et `Retry-After`, 503 fournisseur indisponible sans repli. Distinguer une liaison Lichess expirée d'une session ChessLab expirée.
- Corps d'erreur avec `code, field, ply, path, retryable, requestId` selon pertinence, jamais de jeton ou PGN brut. Une absence d'observations dans une réponse valide conserve le statut 200 et le motif métier.
- Budget initial d'import à tester de 2 Mio, 50 parties, 600 demi-coups par ligne, 10 000 nœuds par lot et profondeur de variantes imbriquées de 16. Refuser avant publication et proposer le découpage. Réviser avec les mesures sur appareils cibles.
