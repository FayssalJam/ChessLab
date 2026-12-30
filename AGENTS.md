# Contribuer à ChessLab

Lire le [document fondateur](MASTER_SPECIFICATION.md), le [plan](docs/README.md), les [décisions](docs/DECISIONS.md), l'[audit initial](docs/AUDIT.md) et les spécifications du domaine touché. Vérifier la révision courante et les modifications locales. L'audit décrit un instant précis du dépôt.

La première mission porte sur le plan de réalisation. La mise en œuvre de la cible commence après validation explicite des fondations par le fondateur. La structure proposée dans la section 36 est indicative. Toute refonte destructive exige une justification technique et fonctionnelle et son accord.

## Pour chaque évolution autorisée

1. Identifier le récit, les usages à préserver, dépendances, alternatives et risques. Expliciter les hypothèses et soumettre les divergences importantes.
2. Écrire un test de caractérisation ou de régression avant modification. Modifier une fonctionnalité cohérente en conservant les chemins et données existants.
3. Vérifier les sources, droits et versions avant tout ajout. Garder règles, calculs, statistiques, hypothèses pédagogiques et formulation IA séparés.
4. Rejouer chaque variante, montrer les dénominateurs et manquants. Aucun résultat inventé, aucune fonction simulée présentée comme disponible. Ne jamais présenter une hypothèse cognitive comme un fait.
5. Protéger les données privées et les secrets. Aucun jeton dans le dépôt, les journaux ou les jeux de tests. Étude et analyse après partie uniquement.
6. Lancer les contrôles du domaine décrits dans la [stratégie](docs/TESTING_STRATEGY.md). Pour une évolution applicative, exécuter `npm run build` et `npm run validate` dans un environnement préparé avec le verrou. Le second contrôle ne remplace pas les tests de l'interface et de la progression.
7. Documenter les résultats réellement observés, les contrôles non réalisés, les limites, la réversibilité et les éléments pédagogiques à relire. Actualiser les documents concernés, la roadmap et le [journal](CHANGELOG.md).

Une story terminée reste démontrable sur le parcours réel, y compris les pannes et les conditions d'accès. Vérifier la qualité pédagogique avec un relecteur indépendant lorsque le contenu l'exige.
