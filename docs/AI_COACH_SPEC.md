# Coach IA sous contrôle des outils

[Plan](README.md) · [Diagnostic](DIAGNOSTIC_ENGINE_SPEC.md) · [Confidentialité](SECURITY_AND_PRIVACY.md)

## Contrat de conversation

**MVP** • Le mode socratique demande l'intention et attire l'attention sur un indice avant de révéler le coup. Le mode analyste permet de rejouer une position terminée, comparer les choix et rejoindre une activité. L'explication indique si elle repose sur une règle, un calcul borné, une cohorte ou une hypothèse. Les rôles enseignant, entraîneur, examinateur, partenaire, spécialiste des ouvertures, conseiller de progression et préparation de compétition se composent ensuite avec les mêmes outils.

1. Vérifier session, autorisation sur les références, finalité d'étude, budget et consentements applicables. Aucune intégration d'assistance à une partie humaine classée en cours.
2. Préparer un dossier minimal avec position autorisée, niveau pédagogique, preuves nécessaires, variantes légales et extraits publiés versionnés. Rechercher d'abord par compétence, position et concept. Ne pas transmettre le PGN complet, les noms ou les notes libres par défaut.
3. Donner au modèle des outils bornés en lecture pour légalité, analyse, menaces candidates, statistiques, tablebase qualifiée, leçon, profil et raisons de séance. Le serveur fixe l'identité et contrôle chaque appel. Traiter les annotations et textes importés comme des données non fiables.
4. Exiger une sortie structurée avec `mode, question, claims[], evidenceRefs[], lineRefs[], uncertainty, alternativeHypotheses[], nextActivityId`. Chaque affirmation factuelle doit référencer un résultat du dossier. Les lignes sont des identifiants de variantes vérifiées. Rendre les notations depuis les outils et contrôler aussi toute notation dans la prose.
5. Contrôler schéma, périmètre, versions, trait, relecture intégrale des coups, perspective, effectifs et correspondance des citations. Rejeter une conclusion sans preuve, une branche illégale ou une prémisse devenue obsolète. Une correction bornée si budget disponible, sinon réponse éditoriale contrôlée et signalement.
6. L'action proposée ouvre une prévisualisation. Aucun modèle n'écrit directement une note, un acquis, une permission ou une récompense. L'utilisateur valide explicitement tout changement de plan.

| Situation | Comportement attendu |
|---|---|
| Demande d'aide avant tentative | Poser une question sur le signal, consigner l'aide, garder la solution cachée |
| PGN incomplet, origine inconnue, moteur muet | Signaler la limite précise et proposer de poursuivre l'étude manuelle |
| Fournisseur indisponible ou quota atteint | Expliquer l'indisponibilité, servir les corrections validées et les révisions existantes |
| Deux hypothèses plausibles | Proposer le test qui les départage, permettre la contestation |
| Position privée supprimée | Invalider les références, le cache associé et les travaux en attente |

## Sélection du fournisseur et mémoire

Un port unique traduit les schémas de réponse et remonte modèle, version, durée, usage et coût. Comparer les fournisseurs sur le même corpus avant de choisir. La bascule vers un autre fournisseur exige le même niveau de garanties de traitement et une autorisation compatible. En l'absence de solution qualifiée, désactiver la génération. Le coût indicatif du [budget](COSTS.md) n'engage aucun fournisseur.

Chiffrer le coût maximal avant l'appel, réserver le budget de façon atomique puis rapprocher l'usage facturé. Plafonner le contexte, les appels d'outils et les répétitions. Mutualiser uniquement des analyses publiques réutilisables. La mémoire privée contient des références supprimables aux objectifs, essais, erreurs observées et préférences, avec date et source. La synthèse conversationnelle ne remplace jamais le journal de preuves.

## Réception

Soumettre chaque changement de modèle, d'outil ou de consigne au [banc IA](TESTING_STRATEGY.md). Contrôler les cas d'abstention et les refus excessifs. Comparer la compréhension du joueur après explication au retour éditorial seul. Le mode IA reste fermé en cas de fuite de données, variante illégale affichée ou incapacité à distinguer faits et hypothèses.
