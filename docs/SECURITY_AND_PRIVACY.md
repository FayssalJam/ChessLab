# Sécurité et confidentialité proposées

[Plan](README.md) · [Stockage](DATA_MODEL.md) · [Exploitation](DEPLOYMENT_GUIDE.md)

Cadre de conception pour un pilote en France et dans l'UE à faire qualifier selon l'entité, les territoires et les prestataires retenus. Les contrôles du tableau décrivent la cible. Les essais locaux couvrent une partie de ces contrôles. Références de travail, [principes et bases légales](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2), [droits des personnes](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre3), [sécurité, sous-traitance et responsabilité](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4).

## Comptes et stockage local

**Étape 1.6 · développement local.** Le [service de comptes](../server/src/accounts.ts) vérifie un mot de passe propre à ChessLab avec [scrypt de Node](https://nodejs.org/docs/latest-v24.x/api/crypto.html) et un sel aléatoire de 16 octets. Paramètres [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) N = 131 072, r = 8, p = 1. Comparaison à durée constante et dérivation également pour un nom inconnu. Deux calculs simultanés, 30 tentatives par minute et cinq échecs par nom par fenêtre fixe de 60 s au maximum sur le processus. La création signale les noms indisponibles. À revoir avant exposition publique, avec la résistance aux abus, la récupération de compte et les limites distribuées.

Le [cookie](../server/src/api.ts) contient un secret aléatoire de 32 octets renouvelé à la connexion. La base conserve son empreinte SHA-256. Expiration absolue après huit heures, suppression à la déconnexion et nettoyage des sessions échues à la prochaine connexion réussie. Cookie HttpOnly, SameSite=Lax, sans Domain. Le préfixe `__Host-` et Secure sont utilisés en HTTPS. Exception de développement en HTTP sur boucle locale avec cookie distinct. Vérification d’origine et [en-tête personnalisé contre les requêtes intersites](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), sans CORS. Garder les corps, cookies, paramètres de retour et réponses privées hors des journaux.

Le [stockage chiffré](DATA_MODEL.md#comptes-et-espaces-locaux-en-16) sépare les comptes après déconnexion. La clé de chaque compte reste lisible par le service et dans sa sauvegarde PostgreSQL. Un script malveillant sur l’origine, une session laissée ouverte ou l’accès à cette base compromettent cette protection. Les fichiers téléchargés et l’espace invité restent en clair. Prévoir une origine dédiée, la protection des sauvegardes, la revue des scripts et des en-têtes de sécurité avant le pilote.

**Données synchronisées.** Désactivé par défaut, avec un accord par compte. Le contenu est enregistré **en clair dans PostgreSQL**, l’interface le dit avant l’accord. L’exploitant et toute copie de la base peuvent donc lire les notes et les noms des en-têtes PGN. L’aperçu d’une reprise reste dans le navigateur jusqu’à la confirmation. Chaque lecture et chaque écriture filtrent sur le propriétaire de la session, et l’en-tête `X-ChessLab-Session` arrête un onglet resté sur un autre compte.

**Effacement.** L’arrêt de la synchronisation supprime la copie en ligne et l’historique de reprise, qui contient une copie des données importées. Les parties enregistrées se suppriment une par une. Les sauvegardes PostgreSQL existantes les gardent. La suppression du compte et la durée de conservation relèvent de l’étape 6.2, à traiter avant tout pilote connecté avec des joueurs.

**Lichess.** [État aléatoire et PKCE S256](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/oauth/oauth.yaml) dans la session de l’onglet pour un seul retour sous dix minutes, contrôle de la redirection et du contexte ChessLab. Le code est retiré de l’adresse avant la requête de session. Le [jeton](../src/lichess.js) reste en mémoire et ne sert que vers Lichess et son explorateur. Aucun accès ChessLab par nom public. Le bouton de révocation demande [DELETE /api/token](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/oauth/api-token.yaml). La fermeture, le rechargement et le changement de compte oublient la liaison locale sans garantir la révocation distante. Vérifier les [anciens accès](../README.md#comptes-et-liaison-lichess), en particulier si le stockage est illisible ou bloqué.

**Essais S1.** Les [contrôles locaux](TESTING_STRATEGY.md#comptes-et-liaison-lichess) emploient des comptes synthétiques et un fournisseur OAuth simulé. Le rôle API ne peut ni lire les lots synthétiques de la 1.5 ni supprimer un compte. Le rôle de migration doit rester séparé.

## Contrôles pour le pilote

| Frontière | Contrôle proposé | Vérification de sortie |
|---|---|---|
| Identité | Session ChessLab révocable distincte de Lichess. PKCE S256, état aléatoire à usage unique et redirection exacte selon les [pratiques OAuth](https://www.rfc-editor.org/rfc/rfc9700.html). Jetons tiers chiffrés côté serveur si autorisés et nécessaires, sinon mémoire de session éphémère. | État invalide refusé, secret absent du DOM, stockage durable du client, URL de retour nettoyée et journaux |
| Navigateur | Cookie de session Secure, HttpOnly et SameSite adapté au flux. Renouvellement à la connexion, contrôle d'origine et protection CSRF des mutations. Politique de contenu restrictive compatible avec Worker et WASM testée en préproduction. | Déconnexion révoque la session. Retour navigateur sans contenu d'un autre compte |
| Données privées | Contrôles de propriétaire sur lecture, écriture, tâches, caches, objets et export. Rôles joueur, auteur, relecteur, éditeur et exploitation. Accès privilégié limité, authentification renforcée et journalisée. | Jeux de test à deux comptes, absence de fuite même après changement de rôle ou de compte |
| Entrées | Validation stricte des schémas et tailles, parsing PGN borné, requêtes paramétrées, texte échappé, URL externes autorisées explicitement. | Entrée non conforme refusée sans mutation, commentaires et noms affichés comme texte |
| Calcul | Exécution isolée, compte sans privilèges, mémoire, CPU, taille et durée plafonnés. File équitable et quotas par utilisateur et fonctionnalité. | Une tâche coûteuse s'arrête et ne bloque pas la suivante |
| Service | TLS, chiffrement au repos, secrets hors dépôt et rotation, mises à jour qualifiées. Facturation hébergée, événements vérifiés et dédupliqués. | Aucune carte bancaire enregistrée, aucun droit décidé par une redirection |
| IA | Outils en lecture autorisés par ressource, minimisation, filtrage des références et sortie vérifiée. Vérifier contrat, entraînement, rétention, sous-traitants, régions et transferts hors EEE avant activation. | Fonctionnement du cœur sans LLM, aucune donnée privée dans les tests de fournisseur |

## Finalités et durées à arbitrer

Ce tableau propose des maximums de fonctionnement, sans prétendre fixer les obligations légales. Valider chaque base, durée, information fournie et exception de conservation avant collecte.

| Donnée | Usage et base à instruire | Conservation proposée et choix |
|---|---|---|
| Profil, objectifs, réglages | Fourniture du service demandé, nécessité contractuelle à qualifier | Vie du compte, revue après 24 mois d'inactivité, avertir avant purge |
| PGN et analyses privées | Analyse demandée, minimisation des données des adversaires | Supprimer le fichier brut après validation ou sous 24 h. Occurrences normalisées jusqu'au retrait par le joueur |
| Essais et hypothèses | Personnalisation expliquée et contestable | Revue des traces détaillées à 12 mois. Conserver les acquis nécessaires au service, expliquer toute perte de précision liée à une purge |
| Dialogue IA | Option distincte avec désactivation possible. Examiner la base et la nécessité de chaque transfert | Pas d'historique brut par défaut. Si activé, fenêtre proposée de 30 jours et suppression anticipée |
| Mesure d'audience et expérimentation | Recueillir le consentement quand nécessaire, documenter toute exemption et permettre le retrait | Identifiants pseudonymes, fenêtre de 90 jours pour le pilote, agrégation sans identifiants ensuite |
| Journaux d'exploitation, exports, sauvegardes | Sécurité et continuité documentées. Isoler les justificatifs comptables selon obligations applicables | Journaux techniques 30 jours, exports privés 24 h, sauvegardes tournantes 30 jours. Accès exceptionnel tracé |

**Droits.** Prévoir information lisible avant import, paramétrage par finalité, accès, rectification, contestation, export JSON et PGN, effacement ou limitation selon le cas. Révoquer les sessions, liaisons et travaux, supprimer objets, conversations, données dérivées et copies chez les sous-traitants selon contrat. Réappliquer les suppressions à toute restauration. Documenter les données légalement conservées et leur séparation. Évaluer le besoin d'une analyse d'impact avant profilage à grande échelle ou ouverture à des publics vulnérables.

**Mineurs.** Pilote commercial adulte proposé. Avant extension, adapter l'information et la vérification d'âge de façon proportionnée. Pour les traitements fondés sur le consentement dans les services en ligne concernés en France, examiner avec la [CNIL](https://www.cnil.fr/fr/enjeux-numeriques/les-droits-numeriques-des-mineurs) les modalités conjointes avant 15 ans. Ne pas traiter ce seuil comme une règle générale de capacité d'achat. Confidentialité maximale par défaut, pas de contact public, achat, ciblage ou notification persuasive automatique.

**Incident.** Isoler le flux, bloquer les accès et travaux concernés, révoquer ou renouveler les secrets, préserver les journaux minimaux, évaluer la portée et les obligations de notification avec le responsable de traitement, restaurer sur environnement isolé puis contrôler les droits et suppressions. Conserver le rapport et tester la correction.
