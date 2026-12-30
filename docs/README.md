# ChessLab · Plan de réalisation

**Dossier fondateur • Phase 0 • 30 décembre 2026**
Base auditée `738127f`. Fondations validées le 30 décembre 2026. [Document fondateur intégral](../MASTER_SPECIFICATION.md) · [Application actuelle](../README.md) · [Décisions du fondateur](DECISIONS.md)

## Décision retenue

**Conserver l'explorateur et financer une première itération de deux semaines consacrée aux variantes et à la fiabilité des parties.** Le premier résultat à montrer est simple. Un joueur prépare deux ordres de coups qui aboutissent à la même position. Il retrouve les deux chemins, reprend la même suite et réexporte son répertoire sans rien perdre.

La [première démonstration locale](../README.md) couvre maintenant les deux chemins, les fragments isolés et les répétitions. L'[audit](AUDIT.md) reste le relevé de la révision initiale. Voir le [bilan de l'itération](PRODUCT_ROADMAP.md) pour les limites et les anomalies de comparaison et de révision qui restent ouvertes.

| Ce qui est établi | Suites opérationnelles |
|---|---|
| Le client Vite compile. Les 34 ouvertures, 6 exemples et 25 exercices passent le contrôle existant. L'arbre en miroir, le scanner, le répertoire et Stockfish local sont réutilisables. | Appliquer le socle retenu et qualifier les droits avant toute diffusion applicative. |
| Le suivi repose sur des compteurs et des lignes stockés dans le navigateur. Les 33 leçons ne forment pas encore un graphe mesurant le transfert. | Préparer le pilote amateur, la revue humaine et les contrôles différés. |
| Des tests de régression et un essai Safari local complètent la compilation et le validateur. | Étendre les essais aux autres navigateurs, aux appareils physiques, aux accès externes autorisés et à la charge. Qualifier les droits avant diffusion. |

### Résultat produit recherché

Un joueur importe une partie terminée, rejoue une décision avant la correction et teste deux explications possibles. L'application adapte la prochaine séance, puis vérifie la compétence sur une situation différente à J+7 et J+30. Si des occasions comparables existent dans ses parties, le bilan indique ce qui a changé et ce qui reste incertain. L'entrée par les ouvertures mène aux mêmes compétences.

| Jalon proposé | Preuve exigée |
|---|---|
| Première itération | Tester les régressions et préserver les deux branches transposées. 16 jours d'ingénierie et 4 jours UX/QA, soit 9 800–15 800 EUR de travail valorisé, sous hypothèses. |
| Pilote pédagogique | Vision et tactique sur huit objectifs. Prouver la différence entre une réussite aidée, un rappel et un test indépendant. |
| MVP commercial | Cinq mondes, deux parcours, 20 compétences mesurables parmi 100 objectifs, au moins 240 positions revues, diagnostic, Explorer, simulation, analyse, progrès, coach vérifié et offre payante. |
| Capacité estimée | 29–40 semaines après validation avec deux ingénieurs et des intervenants UX, QA et pédagogiques. 162 750–388 800 EUR de travail valorisé. Les [hypothèses et exclusions](COSTS.md) font partie du chiffrage. |

**Lecture courte pour décider** • [Arbitrages](DECISIONS.md) → [Audit et défauts reproduits](AUDIT.md) → [Roadmap](PRODUCT_ROADMAP.md) → [Budget](COSTS.md). Le premier lot n'engage pas les dépenses des phases suivantes.

## Les 20 livrables de la première mission

| Nº | Question de travail | Document de référence |
|---|---|---|
| 01 | Que contient le dépôt et qu'a-t-on vérifié ? | [Audit technique et expérimental](AUDIT.md) |
| 02 | Où sont les écarts avec les cinq piliers ? | [Carte des écarts](AUDIT.md) et [vision produit et concurrence](PRODUCT_VISION.md) |
| 03 | Que conserver, améliorer, refactoriser ou remplacer ? | [Registre de réemploi](AUDIT.md) |
| 04 | Comment faire évoluer le client et introduire le serveur ? | [Architecture technique](TECHNICAL_ARCHITECTURE.md) et [API](API_SPECIFICATION.md) |
| 05 | Comment conserver chemins, preuves et historiques privés ? | [Modèle de données et migration](DATA_MODEL.md) |
| 06 | Quels gestes observer et comment les enseigner ? | [Référentiel](COMPETENCY_FRAMEWORK.md), [leçon témoin et exercices](EXERCISE_ENGINE_SPEC.md), [production éditoriale](CONTENT_FACTORY_SPEC.md) |
| 07 | Comment relier mondes, parcours et aventure ? | [18 mondes et 8 parcours](WORLDS_AND_GAMIFICATION.md) |
| 08 | Comment explorer, couvrir et simuler une ouverture ? | [Opening Explorer](OPENING_EXPLORER_SPEC.md) et [répertoire et simulation](REPERTOIRE_ENGINE_SPEC.md) |
| 09 | Quelle activité recommander et quand réviser ? | [Moteur adaptatif](LEARNING_ENGINE_SPEC.md) |
| 10 | Comment tester une cause et vérifier le transfert ? | [Diagnostic](DIAGNOSTIC_ENGINE_SPEC.md) et [coach IA](AI_COACH_SPEC.md) |
| 11 | Comment parcourir le produit sur chaque appareil ? | [Cartographie UX](UX_MAP.md) |
| 12 | Quelle identité graphique préserver et décliner ? | [Direction artistique et composants](DESIGN_SYSTEM.md) |
| 13 | Quel produit vendre et quelles limites annoncer ? | [Contrat du MVP](PRODUCT_VISION.md) et [offre](BUSINESS_MODEL.md) |
| 14 | Dans quel ordre développer et démontrer ? | [Roadmap et première itération](PRODUCT_ROADMAP.md) |
| 15 | Quelles dépendances peuvent bloquer les lots ? | [Ordre des epics](PRODUCT_ROADMAP.md) et [sources, licences et logiciels](DATA_SOURCES_AND_LICENSES.md) |
| 16 | Combien prévoir pour réaliser et exploiter ? | [Budget, formules et scénarios](COSTS.md) |
| 17 | Quels risques justifient un arrêt ou un repli ? | [Registre des risques](RISKS.md) et [sécurité et confidentialité](SECURITY_AND_PRIVACY.md) |
| 18 | Quelles fonctionnalités livrer par epic ? | [Backlog de 49 récits MVP et 3 extensions](BACKLOG.md) |
| 19 | À quoi reconnaît-on une story terminée ? | [Critères par récit](BACKLOG.md) et [preuves de réception](TESTING_STRATEGY.md) |
| 20 | Comment valider, déployer et restaurer ? | [Stratégie de tests](TESTING_STRATEGY.md) et [guide de livraison](DEPLOYMENT_GUIDE.md) |

## Tenue du dossier

Le [document fondateur](../MASTER_SPECIFICATION.md) fait autorité. Les documents spécialisés décrivent la cible sauf quand ils désignent explicitement l'existant. Les tarifs, volumes, seuils et délais sont des hypothèses à revalider. Noter les arbitrages dans le [registre](DECISIONS.md), puis mettre à jour le [journal](../CHANGELOG.md). Les [consignes du dépôt](../AGENTS.md) précisent le cycle de contribution.
