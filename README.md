# ♞ ChessLab

**[Suivre les étapes et retrouver une fonctionnalité](PLAN.md)** · [Conception et audit](docs/README.md) · [Document fondateur](MASTER_SPECIFICATION.md) · [Arbitrages du fondateur](docs/DECISIONS.md)

La première itération permet de revoir et d'exporter plusieurs variantes d'une même partie. Les suggestions d'ouverture reposent sur des scores historiques. Les [résultats du jalon](docs/PRODUCT_ROADMAP.md) précisent les contrôles réalisés et les deux défauts encore suivis.

Application web pour progresser aux échecs :

1. **Arbres d'ouvertures visuels.** Choisissez votre plage Elo avec un curseur (et un « niveau cible » à comparer). L'arbre pousse depuis la position de départ : la ligne jouée forme un tronc lumineux, chaque coup est une sphère dont la taille indique la popularité et la couleur le score obtenu. En mode comparaison, deux arbres en miroir montrent ce qui se joue à votre niveau et chez les plus forts. Sur l'échiquier, les 3 coups les plus joués (ou les meilleurs) s'affichent en flèches avec leur pourcentage, et vous jouez le coup de votre choix. Une **bibliothèque** de 34 ouvertures donne pour chacune un mini-échiquier, sa popularité et son score à votre niveau. La vue **🎯 Étudier** prend une ouverture (choisie dans la liste, cliquée dans la bibliothèque, ou reconnue dès que vous la jouez) et affiche d'un coup toutes ses branches : chaque réponse adverse jouée à votre niveau, votre meilleur coup face à elle, les réponses à préparer en priorité (⚠), les erreurs adverses à punir (🎁), la ligne principale et le plan de pions de la structure. Un clic l'ajoute à « Mon répertoire ».
2. **Répertoire automatique.** À votre tour, le coup qui marque le plus chez les plus forts. Au tour adverse, les réponses qui couvrent 80 % des parties à votre niveau. Export PGN et révision par répétition espacée.
3. **Scanner de position.** Il repère tout de suite fourchettes, clouages, enfilades, découvertes, pièces en prise ou piégées, défenseurs surchargés, rangée arrière faible, roque affaibli, f7/f2 et mats en 1 (pour vous ET contre vous).
4. **Plan de jeu.** Il reconnaît la structure de pions (pion isolé, Carlsbad, chaîne française, Est-indienne, Maroczy, Hérisson, Sicilienne ouverte, Stonewall, pions pendants, centre ouvert ou fermé) et dit **quoi faire avec vos pions** : ruptures, majorités, attaque de minorité, tempête de pions, avant-postes, faiblesses adverses et prophylaxie.
5. **Cours et exercices.** Méthode de réflexion, tactique (fourchette, clouage, enfilade, découverte, échec double, mat du couloir, mat étouffé, sacrifice grec, pièce piégée, sous-promotion), stratégie (12 thèmes) et finales (mats de base, carré, opposition, percée, Lucena, Philidor). Chaque exercice est **vérifié par Stockfish** (`npm run validate`).
6. **Entraînement.** Reconnaissance éclair chronométrée, puzzles Lichess par thème, partie contre Stockfish à Elo réglable avec un coach qui signale opportunités et dangers, revue de partie qui relie chaque erreur au motif manqué, et statistiques par thème.

Stockfish 19 (WASM) tourne **dans votre navigateur**. Le lanceur démarre le serveur web local.

## Lancer sur Mac

Double-cliquez sur **[Lancer ChessLab.command](Lancer%20ChessLab.command)** dans le Finder. Gardez le Terminal ouvert pendant la séance. Le navigateur s'ouvre sur [ChessLab en local](http://localhost:5173/). Pour arrêter le serveur, utilisez **Ctrl+C** dans le Terminal.

Le premier démarrage nécessite Internet. Si Node.js 22 ou plus récent et npm ne sont pas déjà disponibles, le lanceur télécharge [Node.js 24.24.0](https://nodejs.org/dist/v24.24.0/) pour Apple Silicon ou Intel, vérifie son empreinte et le conserve dans `.chesslab/`. Aucune installation globale. Les dépendances sont réinstallées par `npm ci` si la version de Node ou le manifeste change. Un deuxième lancement réutilise le serveur actif.

## Lancer depuis le terminal

```bash
npm ci
npm run dev        # http://localhost:5173
```

Version statique : `npm run build` produit `dist/`, servi par n'importe quel serveur web (`npm run preview` pour tester).

**API de développement facultative.** Le [guide PostgreSQL](docs/DEPLOYMENT_GUIDE.md#api-locale-et-postgresql) permet de tester la migration sur copie et d’[activer les comptes](docs/DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local). Le lanceur Mac et le site statique fonctionnent sans cette API. Avec un compte, la [synchronisation](#retrouver-ses-parties-sur-un-autre-appareil) reste désactivée tant que vous ne l’avez pas acceptée.

## Jouer sur l’échiquier

Cliquez ou touchez une pièce puis sa destination, ou faites-la glisser. Pour roquer, déplacez le roi de deux cases. Le bouton **Aide** sous le plateau rappelle les commandes.

- **Au clavier**, entrez avec Tab. Déplacez le cadre avec les flèches, choisissez la pièce avec Entrée ou Espace, puis faites de même sur la case d’arrivée. Échap désélectionne la pièce. Tab quitte la grille. Hors de la grille, des champs et des dialogues, les flèches gauche et droite parcourent la partie.
- **Dans le champ Coup**, saisissez par exemple `Nf3` ou `g1f3`, puis appuyez sur Entrée. La notation SAN utilise les initiales internationales. Le bouton **⇅** inverse l’affichage. Les coordonnées restent les mêmes.
- **Pour essayer une promotion**, chargez `1r5k/P7/8/8/8/8/8/7K w - - 0 1` avec **FEN/PGN**. Jouez de a7 à b8. Échap ou **Annuler** laisse le pion en a7 et la tour en b8. Recommencez et choisissez **Cavalier**, ou tapez directement `a7b8n`.

Le lecteur d’écran peut parcourir les 64 cases et entendre la sélection, le coup, le trait et les fins de partie. Pendant une réponse automatique, la position reste consultable en lecture seule. [Essais et limites sur les appareils](docs/TESTING_STRATEGY.md#échiquier-et-accessibilité).

## Essayer les variantes sans compte

1. Sous l'échiquier, ouvrez **📋 FEN/PGN**, collez la partie ci-dessous et cliquez sur **Charger**.
2. Sous **Variantes 1...**, alternez entre **d5** et **Nf6**. Cliquez sur **Bg2** dans chaque ligne pour rejoindre la même position. Utilisez **⇅** pour changer de côté.
3. Revenez à un coup antérieur et jouez une autre réponse. Les suites précédentes restent accessibles.
4. Cliquez sur **↓ PGN** pour télécharger toutes les variantes. Pour les relire, ouvrez le fichier comme texte et collez son contenu dans **📋 FEN/PGN**.

```pgn
1. Nf3 d5 (1... Nf6 2. g3 d5 3. Bg2) 2. g3 Nf6 3. Bg2 *
```

Une FEN seule ne contient aucun historique de répétition. Dans **Mon répertoire**, choisissez la position de départ pour exporter ou réviser un fragment isolé.

## Sauvegarder et restaurer

**ChessLab reprend la dernière partie dans le même navigateur, au même endroit et sur la même branche.** Utilisez le même profil et la même adresse, port compris. Dans l’exemple ci-dessus, choisissez **Nf6**, revenez à **Nf3**, fermez l’onglet puis rouvrez ChessLab. Le coup suivant reste **Nf6**. L’orientation est conservée. Si vous étiez dans **Ouvertures**, la reprise ouvre **Scanner & Plan** pour éviter d’envoyer automatiquement les positions à Lichess.

Une seule partie est conservée automatiquement. **Sans compte, téléchargez une copie avant d’ouvrir une autre partie ou de réinitialiser le plateau.** Avec un compte, **Mes parties** en garde plusieurs. Les exercices et les révisions ne remplacent pas la partie pendant la tentative. Une partie contre Stockfish reprend comme position à étudier, sans relancer l’adversaire.

1. Sous le plateau, ouvrez **Sauvegardes** puis **Télécharger une copie JSON**. Le fichier contient la partie avec ses variantes et commentaires, les deux répertoires et leurs notes, les échéances, l’étude sélectionnée et les compteurs d’exercices. Les réglages, la connexion Lichess et le cache restent hors du fichier.
2. Pour revenir à une copie, arrêtez l’activité en cours et sélectionnez le fichier JSON (16 Mio maximum). Comparez les colonnes **Ici** et **Fichier**. Une échéance sans ligne actuelle est conservée. **Annuler** laisse les données intactes.
3. **Remplacer et recharger** remplace les données indiquées, sans fusion. Pour revenir en arrière après confirmation, restaurez la copie téléchargée à l’étape 1.

**En cas d’alerte**, gardez l’onglet ouvert. Si le stockage est plein, téléchargez la copie qui inclut vos modifications en mémoire, libérez de l’espace sans effacer les données de ChessLab puis cliquez sur **Réessayer la sauvegarde**. Un fichier invalide est refusé avant écriture. Si des données locales sont illisibles, elles sont exclues de la copie et protégées contre l’écriture automatique. Restaurez un fichier valide.

Le fichier JSON est en clair et peut contenir des noms dans les en-têtes PGN ou vos notes privées. Conservez-le en lieu sûr. Les données invitées sont partagées entre les utilisateurs du même profil de navigateur. La navigation privée ou l’effacement des données du site peuvent supprimer la reprise.

## Relancer Stockfish

Dans **Scanner & Plan**, lancez une revue puis changez d’onglet pour l’interrompre. Au retour, les variantes affichées concernent la position active. Chaque suite est rejouée en entier avant affichage. Les scores sont donnés du point de vue des Blancs.

Si **Stockfish indisponible** apparaît, la barre et les variantes disparaissent. Choisissez **Relancer l’analyse** sous l’échiquier. Pour une revue interrompue, cliquez à nouveau sur **Analyser la partie**. Le message précise combien de positions ont été évaluées sur le total.

En partie coachée, **Relancer le moteur** conserve la position et le trait. Dans un exercice interrompu par une panne, **Recommencer** repart du début de l’exercice. La tentative interrompue ne compte ni comme réussite ni comme échec.

## Comptes et liaison Lichess

**Invité** reste disponible avec le lanceur Mac ou le site statique. Toute personne utilisant le même profil de navigateur peut retrouver cette partie. Le bouton **Compte · Invité** indique si les comptes sont disponibles.

**Compte ChessLab** demande l’[API locale avec PostgreSQL](docs/DEPLOYMENT_GUIDE.md#activer-les-comptes-en-local). Ouvrez **Compte → Créer un compte**. Choisissez un identifiant et un mot de passe réservé à ChessLab, de 15 caractères ou plus. Gardez-le en lieu sûr, la récupération de compte reste à développer.

1. Jouez un coup comme invité puis créez un compte. Vous obtenez un espace vide. Les données invitées restent intactes.
2. Chargez une partie puis choisissez **Compte → Se déconnecter de ChessLab**. Vérifiez le retour à **Invité** avant de partager l’appareil. Les onglets de cette adresse changent de session ensemble.
3. Essayez un second compte, puis reconnectez-vous au premier. Chaque espace reprend sa propre partie, ses réglages et sa progression dans ce navigateur. La session dure huit heures au maximum.

Les espaces des comptes sont chiffrés sur cet appareil. Pour les rouvrir, il faut la même adresse, le même profil de navigateur et l’accès à la même base de comptes. **Gardez une copie JSON privée** avant tout changement. En cas de panne, le mode invité reste disponible. Une déconnexion non confirmée doit être retentée avant de prêter l’appareil.

**Lichess** est indépendant du compte ChessLab. Depuis **Compte → Lier Lichess**, autorisez l’explorateur et les puzzles sur Lichess. Vous pouvez appliquer votre Elo à « Mon niveau ». Le profil et le jeton restent en mémoire dans cet onglet. Pour retirer l’autorisation côté fournisseur, utilisez **Révoquer la liaison Lichess** avant de recharger, de changer de compte ou de fermer l’onglet. La session ChessLab reste ouverte.

Si la révocation échoue ou si vous aviez déjà autorisé une ancienne version, vérifiez directement les [accès sur Lichess](https://lichess.org/account/security) et les [jetons personnels](https://lichess.org/account/oauth/token). ChessLab retire l’ancien jeton des réglages locaux quand le stockage est accessible. Ne collez plus de jeton dans le navigateur.

## Retrouver ses parties sur un autre appareil

Demande un [compte ChessLab](#comptes-et-liaison-lichess) et le même serveur sur les deux appareils. Aujourd’hui, le serveur est local, donc l’essai se fait avec deux profils de navigateur sur la même machine.

1. **Compte → Activer la synchronisation.** Votre partie en cours, vos notes, votre répertoire et vos progrès sont enregistrés sur le serveur ChessLab, qui peut les lire. L’état s’affiche sous le plateau.
2. **Reprendre les données invitées** montre ce que contient le mode invité avant tout envoi. Choisissez les données, indiquez votre camp, confirmez qu’elles sont à vous, puis **Ajouter à mon compte**. Refaire la même reprise ne crée aucun doublon. Les données invitées restent en place.
3. **Mes parties → Enregistrer la partie du plateau** garde plusieurs parties avec leurs variantes. La même partie n’est enregistrée qu’une fois, ses nouvelles variantes la complètent.
4. Connectez-vous sur l’autre appareil. La partie s’ouvre au même coup et dans la même variante.

**Si les deux appareils ont changé**, ChessLab n’écrase rien et propose **Choisir**. Les éléments propres à chaque appareil sont réunis, vous choisissez la version à garder pour les autres. Un élément supprimé sur un seul appareil peut réapparaître. **Hors ligne**, continuez à travailler, l’envoi reprend ensuite.

**Revenir en arrière.** **Compte → Annuler cette reprise** retire ce qu’elle a ajouté et garde ce que vous avez modifié depuis. **Arrêter et effacer la copie en ligne** laisse vos données dans ce navigateur. Les parties de **Mes parties** se suppriment une par une. La suppression du compte reste à développer.

## Voir tous les coups, même sans statistiques

1. Dans **Ouvertures**, jouez `e4`. Sous la position, **Tous les coups légaux (20)** liste chaque réponse. Cliquez sur l’une d’elles pour la jouer. La liste fonctionne sans réseau.
2. Avec des statistiques, chaque coup montre sa part et son nombre de parties. **Non communiqué** signifie que Lichess ne détaille pas ce coup, pas qu’il n’a jamais été joué.
3. En haut du panneau, une ligne donne la date des chiffres ou explique leur absence.

| Message | Que faire |
|---|---|
| Lichess demande une liaison | Cliquez sur **Lier Lichess**. Sans compte lié, Lichess ne donne aucune statistique. |
| Lichess demande une pause | Attendez l’heure indiquée. La lecture reprend seule. |
| Lichess ne répond pas, est en panne ou refuse l’accès | Continuez avec la liste, puis cliquez sur **Réessayer**. |

Un relevé de plus de 24 heures reste affiché avec sa date pendant son actualisation. [Essais et limites](docs/TESTING_STRATEGY.md#coups-légaux-et-accès-aux-données).

## Premier réglage

Réglez « Mon niveau » et « Niveau cible » dans **Ouvertures**. La vue **Par niveau** montre les coups les plus joués pour la position affichée et leur score par tranche Elo. Les cadences et votre couleur principale se choisissent dans **Réglages**.

## Méthode de travail conseillée

1. **Ouvertures** : jouez vos premiers coups et regardez le badge ★ et les « pièges » adverses.
2. **Mon répertoire** → *Construire* (14 demi-coups, couverture 80 %) → exportez le PGN → *Entraînement* chaque jour.
3. Quand la théorie s'arrête : **Scanner & Plan**. Le plan vous dit quelles ruptures de pions jouer selon la structure obtenue.
4. Après chaque partie : collez le PGN (📋), puis *Analyser la partie*. Les motifs que vous ratez s'affichent ; travaillez-les dans **Entraînement**.

## Architecture

| Fichier | Rôle |
|---|---|
| `src/game-session.js` | arbre des variantes, historique actif, états de fin de partie et lecture / écriture PGN |
| `src/board.js`, `src/board-input.js`, `src/board-grid.js` | plateau partagé, saisie des coups légaux, navigation au clavier et annonces |
| `src/core.js` | géométrie, tables d'attaques, échange statique (SEE) |
| `src/scanner.js` | détection des motifs tactiques et des faiblesses |
| `src/structures.js` | faits de pions, structures classiques, ruptures, plan |
| `src/tree-view.js` | arbre d'ouverture en SVG (mise en page compacte, sphères 3D, infobulles) |
| `src/sync.js`, `src/merge.js` | synchronisation et rapprochement sans doublon |
| `src/openings.js` | bibliothèque des ouvertures |
| `src/components/range-slider.js` | curseur double de plage Elo |
| `src/session.js`, `src/account-dialog.js`, `src/storage.js` | session ChessLab, compte et espaces locaux séparés |
| `src/lichess.js` | connexion OAuth Lichess (PKCE) et profil du joueur |
| `src/study.js`, `src/panels/study-view.js` | étude d'une ouverture : reconnaissance, arbre complet réponse adverse → meilleur coup |
| `src/explorer.js` | client de l'explorateur Lichess (cache daté, état de la source, limite de débit, comparaison par niveau) |
| `src/legal-moves.js` | tous les coups légaux, joints aux statistiques quand elles existent |
| `src/repertoire.js` | construction de l'arbre, export PGN, répétition espacée |
| `src/engine.js` | Stockfish dans un Web Worker (MultiPV, Elo limité) |
| `src/lessons-data.js` | contenu des cours et exercices |
| `src/exercise.js` | moteur d'exercices (suite imposée, meilleur coup, partie contre le moteur) |
| `src/panels/*` | les cinq onglets |
| `scripts/validate-lessons.mjs` | vérification des exercices par chess.js et Stockfish |

Utilisez `npm test` pour les tests locaux, `npm run build` pour la compilation et `npm run validate` pour les ouvertures, exemples et exercices. Les deux tests marqués `todo` reproduisent les défauts A4 et A5 de l'[audit initial](docs/AUDIT.md).

## Sources de données

- [Lichess Opening Explorer](https://lichess.org/api#tag/Opening-Explorer) : parties Lichess filtrées par Elo et cadence, et parties de maîtres.
- [Lichess Puzzles](https://lichess.org/api#tag/Puzzles) : puzzles par thème.
- [Stockfish](https://stockfishchess.org/) 19 via [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3).
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause) et [chessground](https://github.com/lichess-org/chessground) (GPL-3.0-or-later).

## Licence

Le manifeste déclare GPL-3.0-only. Le [registre des sources et licences](docs/DATA_SOURCES_AND_LICENSES.md) précise les vérifications à mener avant diffusion.
