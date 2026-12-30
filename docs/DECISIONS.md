# Décisions soumises au fondateur

[Plan](README.md) · [Risques](RISKS.md) · [Chiffrage](COSTS.md)

**Recommandations D01 à D12 validées par le fondateur le 30 décembre 2026.** Les recommandations portent sur une étape et peuvent être révisées avec les résultats du pilote. Consigner pour chaque choix l'option retenue, l'auteur, la date, les conditions, le responsable et le prochain point de contrôle.

## Avant la phase 1

| ID et question | Option A, avantages et limites | Option B, avantages et limites | Recommandation, risque et conséquence |
|---|---|---|---|
| D01 · Qui servir en premier ? | Amateurs adultes francophones, niveau déclaré autour de 800–1 800 en ligne. Besoin ciblé et entretiens comparables, représentativité limitée | Débutants à experts dès le lancement. Marché de test plus large, contenu et interfaces très différents | **A**. Tester aussi des invités sans Elo. Risque de suradapter les exercices. Conserver les 18 familles et les niveaux indicatifs indépendants des plateformes |
| D02 · Quelle preuve de produit ? | Livrer un Explorer autonome et le commercialiser d'abord. Démonstration rapide, diagnostic et transfert non éprouvés | Construire par étapes une boucle complète avec cinq mondes et un pilote intermédiaire à deux mondes. Coût pédagogique plus important | **B**. L'Explorer reste accessible séparément. Si les ressources manquent, réduire la bêta explicitement et réexaminer la définition du MVP avant vente |
| D03 · Quel cadre de diffusion ? | Maintenir le client sous GPL, documenter les sources correspondantes. Réemploi direct, obligations de diffusion à organiser | Viser un client fermé. Nécessite analyse des droits du code existant, licences adaptées ou remplacements validés. Délais et régressions possibles | **A** après revue juridique. Risque d'incompatibilité avec une stratégie propriétaire. Vérifier séparément serveur, annotations, réseau et binaires. Aucun changement de licence implicite |
| D04 · Quel socle ? | Vite et modules actuels, typage progressif, API Node/TypeScript et PostgreSQL. Une bibliothèque de règles à partager, équipe JS requise | Migration immédiate React/Next et FastAPI. Écosystèmes riches, double environnement et reprise des interactions | **A**. Introduire les types aux frontières, tester le coût du DOM sur un écran. Réviser si l'équipe ou la mesure le justifie. Extraction ou refonte destructive soumise à accord séparé |
| D05 · Quelles données externes ? | API Lichess autorisée, PGN choisis par le joueur et sous-ensembles qualifiés. Faible coût initial, dépendance au service | Index indépendant et connecteurs multiples. Contrôle de profondeur, stockage et droits bien plus lourds | **A**. Garder l'exploration légale autonome et la comparaison personnelle. Vérifier volumes, droits et cache. Différer Chess.com automatisé et les maîtres jusqu'à qualification |
| D06 · Qui conserve la progression ? | Local uniquement. Peu de traitement serveur, perte possible et aucun passage entre appareils | Invité local et compte ChessLab optionnel, synchronisation consentie, liaison Lichess distincte. Continuité avec obligations d'exploitation | **B**. Pilote commercial adulte en UE, mécanismes de suppression, revue des finalités et réversibilité de migration. La création de compte ne conditionne pas l'étude libre |
| D09 · Quelle identité visuelle ? | Faire évoluer l'arbre sombre et sa comparaison, ajouter thème clair et navigation équivalente. Continuité, dette d'accessibilité à traiter | Redessiner d'abord la carte des mondes et la navigation. Univers plus visible, risque d'affaiblir l'arbre | **A**. Geler les parcours historiques par tests visuels et comparer la lisibilité de l'arbre à celle de la liste dès la première itération |
| D10 · Quelle capacité engager ? | Un lot de deux semaines, revue de charge puis engagement par jalon. Exposition financière limitée, calendrier conditionnel | Engager l'ensemble des 29–40 semaines maintenant. Continuité si équipe disponible, forte incertitude sur coûts et apprentissage | **A**. Désigner responsable technique, UX/QA et relecteur pédagogique. Première enveloppe valorisée 9 800–15 800 EUR hors contenu et avis externes. Aucun engagement d'achat par ce dossier |

## Décisions à préparer en parallèle

| ID et échéance | Option A, avantages et limites | Option B, avantages et limites | Recommandation, risque et conséquence |
|---|---|---|---|
| D07 · Production et maîtrise, avant le premier lot éditorial | Vingt objectifs actifs relus en profondeur et règles explicables. Couverture limitée, contrôles auditables | Couvrir immédiatement les 100 objectifs avec beaucoup de génération et un modèle appris. Amplitude, qualité et calibrage incertains | **A**. Réserver du temps d'entraîneur indépendant dès la phase 1. Tester la charge d'une leçon avant d'engager les 240 positions. Si retard, réduire la cohorte de contenus de bêta |
| D08 · IA et calcul, avant tout envoi de contenu privé | Moteur local, vérification ciblée serveur et coach externe limité après qualification. Coût variable contrôlable, dépendance fournisseur | Infrastructure IA dédiée et calcul central permanent. Maîtrise de déploiement, charges et compétences d'exploitation fortes | **A**. Valider prestataire, régions, données, limites par joueur et banc. En cas d'échec, rester en bêta avec aides éditoriales et reporter la promesse IA commerciale |
| D11 · Monétisation, avant test payant | Gratuit utile et un seul niveau premium, prix et quotas expérimentaux. Offre lisible, peu de segmentation | Deux niveaux payants et options clubs dès le lancement. Plus de combinaisons, droits et support coûteux | **A**. 9,99 EUR et 19,99 EUR restent des hypothèses distinctes. Fixer les prix après coûts, entretiens et avis nécessaires. Risque de consommation concentrée à surveiller |
| D12 · Quelle preuve d'efficacité avant extension ? | Compétences acquises durablement par actif avec suivi du transfert. Nécessite plusieurs semaines et assez d'observations | Activation et fréquence comme critères principaux. Lecture rapide, risque de confondre usage et apprentissage | **A**. Utiliser l'activation en diagnostic commercial. Décider du protocole et de l'effet minimal utile avant pilote, puis du déploiement selon J+7, J+30 et parties comparables |

## Trace de validation

Le fondateur a validé les propositions et autorisé le premier jalon sur une branche dédiée. Les options retenues sont A pour D01, D03, D04, D05 et D07 à D12, B pour D02 et D06. Cet accord ne déclenche aucun achat, déploiement de service ni publication de données utilisateur.

| Étape | Statut | Acte attendu |
|---|---|---|
| Fondations D01–D06, D09, D10 | Validées | Premier jalon autorisé sur une branche distincte, sans dépense engagée |
| Programme D07, D12 | Principes validés | Désignation du relecteur, protocole et capacité |
| Prestataires D08 et vente D11 | Principes validés | Conditions de traitement, plafond de dépense, offre et critères d'arrêt |
