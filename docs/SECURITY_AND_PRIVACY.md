# Sécurité et confidentialité proposées

[Plan](README.md) · [Stockage](DATA_MODEL.md) · [Exploitation](DEPLOYMENT_GUIDE.md)

Cadre de conception pour un pilote en France et dans l'UE à faire qualifier selon l'entité, les territoires et les prestataires retenus. Les contrôles ci-dessous restent à implémenter. Références de travail, [principes et bases légales](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2), [droits des personnes](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre3), [sécurité, sous-traitance et responsabilité](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4).

## Priorité immédiate

**Étape 1.5.** L’[API locale](API_SPECIFICATION.md#disponible-en-local-depuis-la-15) expose deux sondes sans données privées. Le [test PostgreSQL](TESTING_STRATEGY.md#api-et-migration-sur-copie) sépare le rôle de migration du rôle de lecture de la version. Les permissions SQL refusent à ce dernier la lecture et la suppression des lots. Les filtres de propriétaire et les clés étrangères composites sont testés avec deux identifiants synthétiques. Le rôle de migration a accès aux deux lots. Il ne doit pas servir l’API. Il reste à lier chaque opération privée à une session vérifiée en 1.6 et à tester les changements de compte.

Le client actuel conserve un jeton porteur dans `cc.settings.v1` et le réinsère dans des chaînes HTML. Un stockage de l'origine est accessible au JavaScript de cette origine, comme le rappelle [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html). Retirer l'affichage du secret et sa persistance avant le pilote connecté. Proposer une reconnexion et la révocation de l'ancien accès sans récupérer le jeton dans le lot de migration.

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
