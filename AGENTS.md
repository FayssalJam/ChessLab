# Contribuer à ChessLab

## Économiser le contexte à chaque session

- Commencer par le résumé de [PLAN.md](PLAN.md) et la seule étape concernée. Vérifier la branche, la révision et les modifications locales. Pour « Avance », suivre l’étape marquée « Prochaine ». Respecter le périmètre explicitement demandé.
- Utiliser l’[index des spécifications](docs/README.md) pour cibler les passages utiles. Consulter le [document fondateur](MASTER_SPECIFICATION.md), les [décisions](docs/DECISIONS.md) et l’[audit initial](docs/AUDIT.md) selon le besoin. L’audit décrit une révision historique.
- Rechercher les symboles et lire des extraits ciblés. Réutiliser les informations déjà vérifiées tant qu’elles restent valides. Limiter les sorties aux différences, résultats et erreurs utiles. Éviter les relectures intégrales et les contrôles identiques sans changement pertinent.
- Adapter l’analyse au risque. Privilégier les modifications ciblées et approfondir en cas d’ambiguïté, de panne, de changement d’architecture ou de risque pour les données. Conserver les tests et vérifications nécessaires.
- À la fin d’un jalon, consigner brièvement l’état, les limites et la prochaine étape dans le plan et le journal. Si le fil est volumineux, recommander une nouvelle conversation pour la suite. Poursuivre les étapes déjà demandées sans imposer de changement de fil.

La première mission porte sur le plan de réalisation. La mise en œuvre de la cible commence après validation explicite des fondations par le fondateur. La structure proposée dans la section 36 est indicative. Toute refonte destructive exige une justification technique et fonctionnelle et son accord.

## Pour chaque évolution autorisée

1. Identifier le récit, les usages à préserver, dépendances, alternatives et risques. Expliciter les hypothèses et soumettre les divergences importantes.
2. Écrire un test de caractérisation ou de régression avant modification. Modifier une fonctionnalité cohérente en conservant les chemins et données existants.
3. Vérifier les sources, droits et versions avant tout ajout. Garder règles, calculs, statistiques, hypothèses pédagogiques et formulation IA séparés.
4. Rejouer chaque variante, montrer les dénominateurs et manquants. Aucun résultat inventé, aucune fonction simulée présentée comme disponible. Ne jamais présenter une hypothèse cognitive comme un fait.
5. Protéger les données privées et les secrets. Aucun jeton dans le dépôt, les journaux ou les jeux de tests. Étude et analyse après partie uniquement.
6. Lancer les contrôles du domaine décrits dans la [stratégie](docs/TESTING_STRATEGY.md). Pour une évolution applicative, exécuter `npm test`, `npm run build` et `npm run validate` dans un environnement préparé avec le verrou. Vérifier aussi les parcours d’interface et de progression concernés. Pour une modification uniquement documentaire, vérifier les références et la cohérence des passages modifiés.
7. Documenter les résultats réellement observés, les contrôles non réalisés, les limites, la réversibilité et les éléments pédagogiques à relire. À chaque étape, actualiser [PLAN.md](PLAN.md), les documents concernés, la [roadmap](docs/PRODUCT_ROADMAP.md) et le [journal](CHANGELOG.md).

Une story terminée reste démontrable sur le parcours réel, y compris les pannes et les conditions d'accès. Vérifier la qualité pédagogique avec un relecteur indépendant lorsque le contenu l'exige.
