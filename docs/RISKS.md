# Risques et mesures de maîtrise

[Plan](README.md) · [Arbitrages](DECISIONS.md) · [Scénarios](TESTING_STRATEGY.md)

Classement qualitatif initial. « Avéré » désigne un constat du dépôt ou d'un test isolé, sans présumer d'incident chez un utilisateur. Les autres probabilités sont des appréciations de planification. Réviser le registre à chaque démonstration.

| ID | Risque • vraisemblance / impact | Signal et responsable | Prévention, repli et contrôle |
|---|---|---|---|
| RQ01 | Perte de ligne ou d'historique • avéré / critique | A1–A3, responsable règles | Chemins et racines distincts. Bloquer la migration et revenir à la copie intacte si perte inexpliquée. T1, T2, R1 |
| RQ02 | Fausse priorité statistique • avéré / fort | A4, poids de préfixe égal à 1 ou masse incohérente, analyste données | Cohortes séparées, provenance et résidu. Désactiver classement et simulation concernés. O2, O3, R2 |
| RQ03 | Dépendance Lichess • élevée / fort | 429 répétés, ruptures du schéma, exploitation | Cache qualifié et file unique. Conserver légaux et corpus privé. Suspendre les appels automatiques. En place depuis la [2.1](TESTING_STRATEGY.md#coups-légaux-et-accès-aux-données) avec un fournisseur simulé. Sans compte Lichess, aucune statistique. O5 |
| RQ04 | Droits insuffisants • moyenne / critique | Source exacte absente ou autorisation ambiguë, fondateur | Registre et revue juridique par composant. Bloquer le lot concerné, proposer une source autorisée ou un parcours sans cette source. B2 |
| RQ05 | Secret exposé ou données croisées • ancien jeton persistant, incident non établi / critique | Jeton durable, ressource retrouvée après changement de compte, responsable sécurité | [Sessions séparées en local](SECURITY_AND_PRIVACY.md#comptes-et-stockage-local), contrôle des anciens accès, protection des clés et droits par propriétaire. Couper la synchronisation, révoquer et traiter l'incident. S1 |
| RQ06 | Migration ou suppression incomplète • élevée / critique | Clés sans correspondance, quota plein, restauration d'un élément effacé, responsable données | [Aperçu, révisions et annulation](DATA_MODEL.md#synchronisation-et-bibliothèque-en-17) démontrés en local. Un élément supprimé sur un seul appareil peut revenir. Suppression de compte à construire. Annuler la bascule et réconcilier avant reprise. S2 |
| RQ07 | Enseignement erroné • moyenne / critique | Alternative rejetée ou désaccord d'entraîneurs, responsable éditorial | Double revue et versions. Suspendre le verdict, retirer le contenu et recalculer la preuve. C1, L2 |
| RQ08 | Maîtrise surestimée • élevée / fort | Réussite en rappel sans progrès sur inédits, responsable pédagogique | Séparation des familles, tests différés et opportunités positives et négatives. Maintenir le statut limité au contexte. L3, D3 |
| RQ09 | Diagnostic causal abusif • élevée / fort | Hypothèse unique sur une partie, entraîneur | Contre-sondes et contradiction enregistrée. Afficher l'observation seule si insuffisant. D2 |
| RQ10 | Erreur ou fuite IA • moyenne / critique | PV non rejouable, référence privée ou consigne dans un PGN, responsable IA | Outils autorisés, validation avant rendu. Fermer le mode et rétablir les explications révisées. I1 |
| RQ11 | Coût et latence • moyenne / fort | File en hausse ou 80 % du plafond mensuel atteint, exploitation | Alerte, quotas, calcul local et traitement différé. Réserver la capacité aux activités essentielles. I2, U2 |
| RQ12 | Dérive de périmètre • élevée / fort | Débit de revue inférieur au besoin ou jalon non démontrable, produit | Financement par jalon et leçon pilote. Reporter les extensions. Aucun renommage d'une bêta incomplète en MVP |
| RQ13 | Interface trop dense • élevée / moyen | Abandon, commande impraticable au toucher, UX | Tester les tâches sur la liste et la carte, réduire les détails par défaut et préserver les deux voies. U1 |
| RQ14 | Confidentialité des mineurs et fair-play • moyenne / critique | Usage hors périmètre ou assistance en partie humaine, fondateur | Pilote adulte, usage d'étude et après partie, aucune connexion à une partie humaine active. Suspendre les usages à risque avant extension. S1, I1 |
| RQ15 | Viabilité économique • inconnue / fort | Coût variable supérieur à la contribution ou faible valeur perçue, produit | Tester l'offre et les plafonds. Rester en bêta si la contribution est négative. B1 |
| RQ16 | Indisponibilité ou perte de données • moyenne / critique | Restauration trop lente ou sauvegarde inutilisable, exploitation | Répétition chronométrée hors production. Geler la vente ou la bascule si les objectifs ne sont pas atteints. B2 |

**Règle de revue.** Pour chaque risque ouvert, désigner une personne, dater le prochain contrôle, conserver le résultat et estimer le risque restant. La validation technique ne clôt ni une question de droits ni une incertitude pédagogique.
