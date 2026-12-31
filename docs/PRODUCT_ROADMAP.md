# Roadmap priorisée et dépendances

[Suivi par fonctionnalité](../PLAN.md) · [Conception](README.md) · [Arbitrages](DECISIONS.md) · [Backlog](BACKLOG.md) · [Charge et coûts](COSTS.md)

**Point de départ.** Phase 0 validée par le fondateur le 30 décembre 2026 (T0). Les fourchettes sont des hypothèses de capacité et non des engagements calendaires. Pilote web français, deux ingénieurs à quatre jours productifs par semaine chacun, UX/QA deux jours par semaine au total et filière pédagogique distincte.

## Séquence proposée

Le [plan de suivi](../PLAN.md#calendrier-et-lecture-des-états) décompose cette séquence en étapes numérotées. Chaque étape indique le résultat à montrer et renvoie aux besoins du backlog. La [phase 1](../PLAN.md#1-fondations) va de la démonstration locale 1.1 à la validation complète 1.8.

| Phase | Durée indicative après T0 | Charge technique | Responsable et démonstration de sortie |
|---|---:|---:|---|
| 0 · Audit et conception | Dossier présent | Hors prévision | Fondateur et responsables de domaine valident D01 à D06, D09 et D10, désignent les rôles et financent un premier lot |
| 1 · Fondations | 4–6 semaines | 32–48 j | Technique, E01–E02. Charger, bifurquer, reprendre sans perte, vérifier les règles, restaurer les données privées et garder le moteur local |
| 2 · Explorer | 6–8 semaines | 48–64 j | Produit ouvertures, E03–E05. Comparer, préparer, exporter, simuler puis expliquer une position. Les classifications statistiques sont vérifiées |
| 3 · Apprentissage | 6–8 semaines | 48–64 j | Pédagogie, E06–E08. Graphe de 100 objectifs, publication contrôlée, séance expliquée, preuve différée. Premier pilote Vision et Tactique sur huit compétences, avec sondes de calcul F04.01 à F04.03 disponibles en soutien |
| 4 · Mondes | 3–4 semaines | 24–32 j | Produit, E09. Cinq mondes, deux parcours, 20 compétences actives et 240 positions revues. Une récompense et des preuves communes |
| 5 · Diagnostic et coach | 6–8 semaines | 48–64 j | Responsable pédagogique et technique, E10–E11. PGN → hypothèse → sonde → révision → observation. Coach qualifié sur banc et essai de repli |
| 6 · MVP commercial | 4–6 semaines | 32–48 j | Fondateur et exploitation, E12. Parcours complet, droits gratuits et premium, répétition de restauration, mesure des coûts, décision de mise en vente |
| 7 · Industrialisation | Après preuve d'usage et d'apprentissage | À réestimer | E13–E15. Connecteurs autorisés, régions et contenus, langues, mobilité puis usages collectifs selon résultats |

**Somme phases 1–6** • 29 à 40 semaines, 232 à 320 jours d'ingénierie. Le [budget](COSTS.md) détaille les charges complémentaires de conception, de QA et de production pédagogique. Le délai augmente si les revues, accords ou retours J+30 tardent. Réserver la production éditoriale dès la phase 1, avec au moins deux intervenants indépendants. Démarrer les premières observations longitudinales en phase 3. Les délais de preuve pédagogique ne se compressent pas en accélérant le code.

## Ordre et dépendances

| Epic | Prérequis | Livrable consommé par la suite | Décision en cas de retard |
|---|---|---|---|
| E01 | D03, D04 et tests du client | Session, historique et analyse fiable | Reporter la réorganisation visuelle |
| E02 | E01 pour le rejeu, D05–D06 pour le compte | Identité, import et migration | Étude locale seulement pour la démo, pas de pilote connecté |
| E03 | E01, contrat Lichess D05 | Instantanés, filtres et chemins | Légaux et corpus privé. Suspendre la promesse de statistiques publiques |
| E04 | E02 et E03 | Choix, historique, PGN, couverture | Préférer un import vérifié à une génération non contrôlée |
| E05 | E03 et E04 | Tirage et sortie de théorie | Rappel identifié comme tel, aucun faux mode réaliste |
| E06 | D02, D07, moteur de validation E01 | Compétences, droits et versions | Continuer la revue manuelle, réduire la bêta explicitement |
| E07 | E01 et E06 | Tentative, correction, aide et partition | Ne publier que les formats qualifiés |
| E08 | E02, E06 et E07 | État, mémoire et recommandation | Retour à la file d'échéances si score non validé |
| E09 | E08 et couverture de contenu | Missions, parcours et projections | Montrer seulement les régions prêtes |
| E10 | E02, E04, E07 et E08 | Opportunités, hypothèses et sondes | Garder les constats seuls pour les cas incertains |
| E11 | E06, E08, E10 et D08 | Dialogue ancré dans les preuves | Maintenir la bêta éditoriale, reporter l'ouverture IA |
| E12 | Critères transversaux dès E01, E05, E09, E10 et E11 pour la vente | Service exploitable et mesuré | Rester en accès contrôlé si un critère bloquant manque |

Le chemin critique technique passe par règles, identité, tentatives, mémoire, diagnostic et outils vérifiés. La voie des ouvertures rejoint le diagnostic par les écarts de répertoire. En parallèle, la chaîne droits → création → revue indépendante → contrôles différés peut fixer la date réelle. Les questions de plan en phase 2 utilisent d'abord un contenu revu manuellement, ensuite le catalogue versionné.

## Première itération de deux semaines, validée par le fondateur

| Période | Travail et preuve | Budget technique |
|---|---|---:|
| J1–J2 | Reproduire le build standard et la validation en environnement propre, enregistrer les cas A1–A5 et le comportement des cinq panneaux | 3 jours |
| J3–J5 | Encapsuler le chemin de partie et sa relecture. Tests T1/T2 avec retour à un embranchement et répétition | 5 jours |
| J6–J8 | Réparer la projection de chemins transposés et l'export A1, sans changer l'algorithme de disposition SVG. Vérifier PGN, racine isolée et préservation de l'original | 5 jours |
| J9–J10 | Démonstration sur deux orientations et mobile, contrôle de non-régression, estimation revue et décision de poursuite | 3 jours |

**Démonstration attendue.** Charger les deux séquences A1, naviguer dans chacune, voir Bg2 sur les deux chemins, exporter puis relire. Confirmer l'historique A3. Conserver A4 et A5 comme défauts suivis jusqu'aux lots associés. Aucun changement de licence, suppression de données ou publication externe dans cette itération.

À chaque jalon, décider continuer, corriger ou réduire le périmètre pilote. Évaluer les preuves avec les pondérations de la section 35 du [document fondateur](../MASTER_SPECIFICATION.md), en donnant priorité aux exigences de sécurité et de fiabilité qui restent bloquantes.

## Bilan du premier jalon local · 30 décembre 2026

La branche `feature/launcher-variantes` contient le [lanceur et la démonstration](../README.md). L'[audit](AUDIT.md) décrit le code antérieur. Les [contrôles](TESTING_STRATEGY.md) portent sur le client local.

| Cas | Résultat et périmètre |
|---|---|
| A1 | Les deux ordres de coups conservent Bg2 dans les lignes du répertoire, à l'export PGN et après relecture. Le passage d'une branche à l'autre garde la principale. |
| A2 | Une racine isolée se retrouve dans le répertoire, l'étude, le tirage de révision et l'export. Le début au 23e coup des Noirs conserve sa numérotation. |
| A3 | La troisième occurrence permet de réclamer la nulle en analyse. La cinquième termine la partie. Le retour arrière et la bifurcation utilisent seulement les ancêtres de la position. |
| A4 · ouvert | E03.2 doit traiter le double comptage des tranches identiques. Éviter de comparer une tranche à elle-même. |
| A5 · ouvert | E04.4 doit distinguer archivage et effacement. Recréer une ligne peut encore restaurer son ancienne échéance. |

**Recommandation pour la suite.** Poursuivre les fondations après revue de cette démonstration. Priorité à la qualification des interruptions et pannes du moteur, à l'accessibilité de l'échiquier et à la sauvegarde et restauration locales avant E02 connecté. Le lanceur et cette itération ne clôturent pas la phase 1. Conserver l'enveloppe indicative de 32 à 48 jours pour l'ensemble de la phase. Un essai local ne suffit pas à réestimer les travaux sur les identités, les migrations et la compatibilité des appareils.

**Retour arrière.** Exporter d'abord la partie active en PGN. Revenir au commit du lanceur pour retrouver le client précédent. Les répertoires conservent leur format local. L'ancien client ignore les racines personnalisées et leurs échéances spécifiques. Éviter de rouvrir une étude personnalisée dans cette ancienne version.

## Étape 1.2 · Fiabilité de Stockfish · 30 décembre 2026

Le [besoin 01.4](BACKLOG.md#e01--partie-fiable-et-variantes) est démontré en local sur `feature/launcher-variantes`. Les [essais T3](TESTING_STRATEGY.md#stockfish-en-local) couvrent le changement d’activité, les variantes illégales, les pannes et la reprise de l’analyse, des exercices et de la partie coachée. Aucun changement de format ni de dépendance.

**Suite au jalon 1.2.** L’étape 1.3 couvre l’échiquier et son accessibilité. Le coût du redémarrage du Worker après interruption reste à mesurer sur téléphone.

**Retour arrière.** Exporter la partie active en PGN avant tout rechargement. La version `3ff75c2` conserve les variantes et utilise les mêmes données locales. Elle perd les contrôles et les possibilités de relance de l’étape 1.2.

## Étape 1.3 · Échiquier et accessibilité · 31 décembre 2026

Le [besoin 01.1](BACKLOG.md#e01--partie-fiable-et-variantes) est démontré en local sur `feature/launcher-variantes`. Les [essais T1](TESTING_STRATEGY.md#échiquier-et-accessibilité) comparent les deux orientations sous Chromium et WebKit. Le plateau partagé garde Chessground pour les gestes et les annotations. Les cases accessibles et le champ SAN/UCI utilisent les mêmes coups de chess.js et les mêmes contrôles de progression que le reste de l’application.

**Suite au jalon 1.3.** Passer à [1.4, sauvegarde automatique et restauration locale](../PLAN.md#1-fondations). Avant validation en 1.8, compléter le toucher simulé et la lecture virtuelle par des essais sur téléphone et avec VoiceOver. Reprendre Firefox. Le mode aveugle pédagogique et la navigation dans l’arbre sortent du scénario 01.1.

**Retour arrière.** Exporter le PGN actif puis reprendre `9195512`. Les formats des parties, des exercices et du répertoire, les dépendances applicatives et les contenus pédagogiques restent identiques. Cette version perd la saisie au clavier sur le plateau et rétablit la promotion en dame lors d’un appui sur Échap.

## Étape 1.4 · Sauvegarde automatique et restauration locale · 31 décembre 2026

Les [essais T2 et S2](TESTING_STRATEGY.md#sauvegarde-et-restauration-locales) démontrent la reprise de la variante exacte et la [restauration locale](../README.md#sauvegarder-et-restaurer) sur Chromium et WebKit. Une copie versionnée en clair couvre une partie, les deux répertoires, les notes, les échéances, l’étude et les compteurs. Elle exclut la connexion Lichess. Les écritures restent locales, sans nouvelle dépendance. Prévoir de la place pour le journal de restauration et éviter les modifications simultanées dans plusieurs onglets.

**Retour arrière.** Avant de remplacer les données, télécharger leur copie JSON pour pouvoir la réimporter. Avant de revenir au code de `8d2cae5`, terminer toute restauration interrompue, télécharger la copie JSON et exporter le PGN. Cette version relit les anciennes clés du répertoire et de progression. Elle ignore `cc.game.v1` et ne sait pas importer le JSON. Réouvrir le PGN manuellement. Après retour en 1.4, vérifier quelle partie reprendre avant de jouer.

**Suite au jalon 1.4.** Passer à [1.5, architecture backend et base de données](../PLAN.md#1-fondations). Le besoin 02.3 reste partiel. Préparer la migration réversible sur copie, puis vérifier les comptes séparés et la synchronisation en 1.6 et 1.7. Firefox, les appareils physiques et la relecture indépendante restent à qualifier.

## Étape 1.5 · Architecture backend et base de données · 31 décembre 2026

La [démonstration locale](DEPLOYMENT_GUIDE.md#api-locale-et-postgresql) relie Node et TypeScript à PostgreSQL sans changer le lanceur ni la sauvegarde du navigateur. Les [essais sur copie](TESTING_STRATEGY.md#api-et-migration-sur-copie) vérifient la reprise après panne, le refus d’un conflit et la restauration dans une autre base. Le serveur ne publie aucune opération sur les parties. Les comptes et la bibliothèque privée restent prévus, la reprise 02.3 reste partielle.

**Retour arrière.** Arrêter l’API laisse le client de `15322bc` utilisable avec les mêmes données. Le retrait du schéma exige une base sans lots. En cas de refus, conserver la base, sauvegarder et vérifier une restauration isolée. Aucune suppression automatique des copies.

**Suite proposée.** Passer à [1.6, comptes et authentification](../PLAN.md#1-fondations). Déduire le propriétaire de la session ChessLab, vérifier le changement de compte sur le même navigateur et séparer la révocation Lichess. Conserver l’étude invitée et réserver la reprise consentie des données au jalon 1.7.

## Étape 1.6 · Comptes et authentification · 31 décembre 2026

**D06 en local.** L’[API facultative](DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local) ouvre une session ChessLab par identifiant et mot de passe. L’invité garde son espace. Les [essais S1](TESTING_STRATEGY.md#comptes-et-liaison-lichess) retrouvent les données des deux joueurs dans le même navigateur et exercent l’expiration, la révocation et les pannes. Le fournisseur Lichess a été simulé. Le besoin 02.2 reste partiel jusqu’à la vérification d’un accès externe autorisé.

**Retour arrière.** Exporter chaque espace, se déconnecter, puis relancer le client sans proxy. Garder la base de comptes et le stockage du navigateur pour pouvoir rétablir les lectures chiffrées. Le retrait du schéma refuse les comptes ou lots encore présents.

**Suite proposée.** [1.7 · Synchronisation et bibliothèque privée](../PLAN.md#1-fondations). Prévisualiser les données de l’appareil, demander l’accord, dédupliquer et vérifier le retour arrière et la reprise sur un second appareil. Aucune sauvegarde de joueur transférée en 1.6.

## Étapes 1.7 et 1.8 · Synchronisation, bibliothèque et validation · 31 décembre 2026

Avec un compte et après accord, le joueur [retrouve sa partie sur un second appareil](../README.md#retrouver-ses-parties-sur-un-autre-appareil) sans doublon et garde plusieurs parties privées. Rien n’est envoyé avant sa confirmation. Le [parcours de validation](TESTING_STRATEGY.md#validation-des-fondations) réussit sous Chromium et WebKit, y compris pendant les pannes et les changements de compte. Les besoins 02.3 et 02.4 sont démontrés en local. Le besoin 02.2 reste partiel sans essai Lichess réel.

**Retour arrière.** Le joueur annule la reprise ou arrête la synchronisation depuis **Compte**, sans toucher aux données de son navigateur. Côté serveur, arrêter l’API rend l’espace invité, inchangé. Le retrait de la migration 003 est refusé tant qu’une partie ou un accord existe. [Procédure après restauration de la base](DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local).

**Avant un pilote avec des joueurs.** Essai Lichess réel, suppression de compte et durée de conservation, HTTPS, essais sur téléphones, avec VoiceOver et sous Firefox.

**Suite proposée.** [2.1 · Coups légaux et accès aux données](../PLAN.md#2-ouvertures).

## Étape 2.1 · Coups légaux et accès aux données · 31 décembre 2026

Le joueur [voit et joue tous les coups légaux](../README.md#voir-tous-les-coups-même-sans-statistiques), même sans réseau. Les chiffres portent leur date et leur absence est expliquée. Les [essais O1 et O5](TESTING_STRATEGY.md#coups-légaux-et-accès-aux-données) réussissent sous Chromium et WebKit avec un fournisseur simulé. Les besoins 03.1 et 03.5 sont démontrés en local.

**Retour arrière.** Revenir au code de `9b11041`. Le cache garde la même clé et l’ancienne version le relit. Aucune donnée du joueur ne change de format.

**À décider.** [API Lichess ou base locale](OPENING_EXPLORER_SPEC.md#9-api-lichess-ou-base-locale).

**Suite proposée.** [2.2 · Filtres et comparaison des niveaux](../PLAN.md#2-ouvertures), avec la correction du double comptage A4.
