# Livraison et retour arrière

[Plan](README.md) · [Tests](TESTING_STRATEGY.md) · [Droits de distribution](DATA_SOURCES_AND_LICENSES.md)

## Aujourd'hui

Prérequis de reproduction standard, environnement propre avec Node et npm compatibles avec le verrou, accès autorisé au registre. L'audit a exercé directement les entrées Node précisées dans [l'audit](AUDIT.md).

```sh
npm ci
npm run validate
npm run build
npm run preview
```

Pour le développement local utiliser `npm run dev`. La prévisualisation sert à vérifier `dist/` localement. Pour une diffusion statique, vérifier le chemin relatif Vite, l'accès HTTPS, le type MIME `application/wasm`, le chargement du Worker depuis le sous-chemin réel et le retour OAuth. Ne distribuer aucun paquet avant vérification des notices et sources correspondantes. Il n'y a pas de serveur ChessLab à provisionner dans la version actuelle.

## Cible après validation

1. **Préparer** trois environnements isolés et des identités distinctes. Données de test synthétiques identifiées ou corpus autorisé. Aucun export de production en développement. Figer Node, gestionnaire, moteur, réseau, migrations, manifeste de contenu et révision web.
2. **Construire une fois** sur CI propre. Vérifier verrou, dépendances, droits, tests, scripts, taille des actifs et reproduire le manifeste d'artefacts. Associer commit, empreintes et rapports. Promouvoir les mêmes artefacts en préproduction et production.
3. **Préparer la base** par migration additive. Créer une sauvegarde et restaurer dans un espace isolé. Tester le client précédent avec le nouveau schéma, mesurer les écarts de reconstruction et bloquer si une ligne est perdue.
4. **Déployer** API et consommateur compatibles, ensuite web avec fonctions nouvelles désactivées. Servir actifs versionnés en cache long, index et jetons de session hors cache partagé. Renouveler ensemble le JS et le WASM du moteur.
5. **Tester** disponibilité web, santé API et base, prise en charge d'une tâche, exercice local, retour OAuth de test autorisé, export PGN avec transposition, isolation, reprise, absence d'IA et facturation en bac à sable.
6. **Ouvrir progressivement** équipe, cohorte volontaire puis population élargie. Surveiller erreurs, p95 par opération, ancienneté de la file, cache, 429, abandons, coût par fonction et contestations. Journaliser les identifiants techniques, sans FEN privée, PGN, requête utilisateur ou secret.
7. **Revenir** en cas de perte, fuite, illégalité affichée ou comptage erroné. Couper la fonction, bloquer les travaux associés, restaurer manifeste et version précédente, conserver les écritures légitimes et réconcilier le journal avant réouverture. Aucune suppression de colonne avant expiration du délai de retour et validation de la migration.

## Objectifs initiaux à éprouver

Pilote connecté, perte maximale visée 24 h et rétablissement sous 8 h. Avant vente, viser respectivement 1 h et 4 h, sous réserve d'offre d'hébergement et exercice chronométré. Prévoir sauvegarde chiffrée hors du domaine de panne et journal de transactions compatible avec cet objectif. Exercice de restauration avant ouverture, ensuite trimestriel et après changement majeur. Contrôler un échantillon de parties, répertoires, échéances, autorisations, paiements et suppressions. Le budget de base ne garantit pas ces objectifs. Présenter l'écart de coût avant commercialisation.
