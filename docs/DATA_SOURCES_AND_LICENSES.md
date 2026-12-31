# Registre des dépendances, sources et droits

[Plan](README.md) · [Arbitrage D03](DECISIONS.md) · [Livraison](DEPLOYMENT_GUIDE.md)

Relevé documentaire au 30 décembre 2026 à partir de la révision `738127f` et des sources liées. À recontrôler à chaque livraison. Les décisions proposées n'engagent aucun fournisseur et ne valent pas avis juridique.

## Logiciel distribué

| Composant observé | Provenance et régime indiqué | Action avant diffusion |
|---|---|---|
| ChessLab 1.0.0 | [Manifeste](../package.json) GPL-3.0-only. Le README mentionne GPL-3.0. Aucun fichier de licence racine dans la révision initiale. | Confirmer les droits des contributeurs et le périmètre, joindre texte, notices et sources correspondantes au livrable web. Examiner indépendamment contenu et service. |
| chess.js 1.4.0 | [Projet amont](https://github.com/jhlywa/chess.js) et LICENSE du paquet contrôlé, BSD-2-Clause | Conserver copyright, conditions et exclusion de garantie dans les distributions applicables. Clarifier la formulation groupée de l'ancien README. |
| Chessground 9.2.1 | [Projet et conditions du composant](https://github.com/lichess-org/chessground), GPL-3.0-or-later dans le verrou et le paquet | Le projet demande la disponibilité sous GPL des sources de l'œuvre web combinée. Fournir l'accès aux sources correspondantes aux utilisateurs. Qualifier les limites de l'ensemble distribué. |
| Pièces intégrées à `chessground.cburnett.css` | Le [registre graphique de Lichess](https://github.com/lichess-org/lila/blob/master/COPYING.md) attribue cburnett à Colin M. L. Burnett sous GPLv2+ | Vérifier la filiation des SVG embarqués et inclure les mentions adaptées. |
| Stockfish npm 19.0.1 et Stockfish.js 19 lite single | [Port JS](https://github.com/nmrugg/stockfish.js) et [moteur officiel](https://github.com/official-stockfish/Stockfish) sous GPLv3 | Le WASM et le JS sont livrés au navigateur. Rattacher le binaire exact à ses sources, réseau, correctifs et instructions de génération, fournir licence et accès correspondant. Le lien générique au projet amont ne démontre pas la correspondance. |
| Vite 5.4.21, Rollup 4.64.8, esbuild 0.21.5 | [Verrou](../package-lock.json), MIT pour ces versions | Outils de construction. Inventorier également les transitives, dépendances facultatives, avis de sécurité et morceaux réellement distribués avant mise en production. |
| Inter, Space Grotesk, JetBrains Mono | Google Fonts distant dans [index.html](../index.html). Répertoires OFL pour [Inter](https://github.com/google/fonts/tree/main/ofl/inter), [Space Grotesk](https://github.com/google/fonts/tree/main/ofl/spacegrotesk) et [JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) | Privilégier les polices système ou héberger les fichiers identifiés avec leurs licences exactes. Évaluer les flux externes. |

Empreintes SHA-256 de référence, simples contrôles d'identité des deux fichiers présents dans le dépôt. L'audit n'a pas comparé ces fichiers à ceux de l'archive npm complète de Stockfish.

| Fichier sous `public/engine` | SHA-256 |
|---|---|
| `stockfish-19-lite-single.js` | `ccb130d7ff29408531c47d859a49f91d59d4f482d05a53eb1a3231a4f624c91a` |
| `stockfish-19-lite-single.wasm` | `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de` |

Contrôle complémentaire de première itération, les deux fichiers publics sont identiques octet par octet aux fichiers de `stockfish@19.0.1` installés par `npm ci`. Il reste à qualifier les sources de compilation et les notices avant diffusion.

Le lanceur macOS peut télécharger localement [Node.js 24.24.0](https://nodejs.org/dist/v24.24.0/) avec npm intégré. Les [empreintes de référence](https://nodejs.org/dist/v24.24.0/SHASUMS256.txt) des archives Darwin sont fixées dans le lanceur. La distribution conserve son fichier LICENSE et ses mentions tierces dans `.chesslab/`, exclu du dépôt et du build web.

## Serveur local

**D04 · 31 décembre 2026.** [Manifeste](../server/package.json) et [verrou](../server/package-lock.json) séparés du client. Aucun service payant ajouté en 1.5. Les outils de migration et de test utilisent le lecteur ChessLab et chess.js déjà référencés. Versions contrôlées sur Mac Apple Silicon. Revoir la maintenance et les avis à chaque livraison, avant toute ouverture réseau.

| Composant | Origine, régime et suivi |
|---|---|
| Node 24.24.0, npm 11.21.3 | Même distribution que le lanceur. Exécution de [TypeScript par Node](https://nodejs.org/api/typescript.html) avec syntaxe effaçable, stable depuis 24.12. [Fin de support de la branche 24](https://github.com/nodejs/Release#release-schedule) prévue le 30 avril 2028. |
| PostgreSQL 17.12 | [Sources](https://ftp.postgresql.org/pub/source/v17.12/) et [licence PostgreSQL](https://www.postgresql.org/about/licence/). Archive `tar.bz2` vérifiée avec le [SHA-256 publié](https://ftp.postgresql.org/pub/source/v17.12/postgresql-17.12.tar.bz2.sha256). Compilation locale de test sans TLS, hors livraison. [Fin de support de la branche 17](https://www.postgresql.org/support/versioning/) prévue le 8 novembre 2029. |
| [pg 8.23.1](https://registry.npmjs.org/pg/8.23.1) | Pilote [node-postgres](https://github.com/brianc/node-postgres), MIT. Dépendances d’exécution MIT ou ISC selon le verrou. Seule dépendance directe du serveur en exécution. |
| [TypeScript 6.0.3](https://registry.npmjs.org/typescript/6.0.3), [types Node 24.19.5](https://registry.npmjs.org/@types/node/24.19.5), [types pg 8.23.1](https://registry.npmjs.org/@types/pg/8.23.1) | Contrôle statique seulement. Apache-2.0 pour TypeScript et MIT pour les types. Pas de date de fin de maintenance retenue pour les paquets npm. Vérifier leurs mises à jour et les notices avant diffusion. |

## Chiffrement local en 1.6

Le [verrou web](../package-lock.json) fixe [@noble/ciphers 2.5.0](https://registry.npmjs.org/@noble/ciphers/2.5.0), paquet MIT sans dépendance d’exécution. Source [noble-ciphers](https://github.com/paulmillr/noble-ciphers), [notice distribuée](../public/licenses/noble-ciphers.txt). AES-256-GCM synchrone pour le journal de restauration et les espaces chiffrés. Le serveur utilise `node:crypto` sans nouvelle dépendance. Pour Lichess, conserver le flux OAuth public sans demande de permission supplémentaire. Aucune validation d’accès de production.

## Données, accès et repli

| Source et périmètre | Conditions repérées et décision MVP | Indisponibilité ou restriction |
|---|---|---|
| [Lichess API](https://lichess.org/api), [conditions](https://lichess.org/terms-of-service), [schéma Explorer](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/lichess.yaml) | Les conditions envisagent usage commercial sous réserve des licences par service et du fair-play. Route de parties classées avec OAuth2, sans permission additionnelle indiquée dans ce schéma. Identifier le client serveur. Respecter les [consignes de débit](https://lichess.org/page/api-tips), une requête à la fois, pause d'au moins une minute sur 429. Valider contrat, cache et volume de production. | Coups locaux, cache autorisé daté et corpus personnel. Aucun quota garanti. Interdire extraction massive via API et rotation de comptes. |
| [Exports Lichess](https://database.lichess.org/) • parties standard, puzzles, évaluations | Déclaration générale CC0 pour les exports concernés. Usage commercial et redistribution possibles pour les lots ainsi couverts. Garder source, date et licence par lot. Minimiser les données personnelles et distinguer l'API en direct des fichiers exportés. | Sous-ensembles nécessaires seulement, contrôlés puis versionnés. Aucune reprise automatique de commentaires tiers. |
| [Parties diffusées](https://database.lichess.org/#broadcasts) | Exception spécifique CC BY-SA 4.0. [Conditions de la licence](https://creativecommons.org/licenses/by-sa/4.0/) avec attribution, indication des adaptations et partage à l'identique applicable. | Exclure au MVP hors filière qualifiée séparément. |
| [Nomenclature chess-openings](https://github.com/lichess-org/chess-openings) | CC0-1.0 pour l'ensemble publié. Épingler la révision, documenter les traductions et vérifier les séquences. | Conserver les 34 entrées locales après contrôle des droits et du sens. |
| [lila-openingexplorer](https://github.com/lichess-org/lila-openingexplorer) et base maîtres | Code AGPL-3.0. Cette licence logicielle ne tranche pas les droits de redistribution des parties de maîtres. Le client accepte un paramètre maîtres mais n'offre pas le parcours complet. | Pas d'auto-hébergement ni de redistribution du corpus sans instruction du dossier spécifique. |
| [Chess.com PubAPI](https://www.chess.com/news/view/published-data-api) et [accord utilisateur](https://www.chess.com/legal/user-agreement) | Accès public en lecture et limites techniques documentés. Des restrictions commerciales figurent dans les conditions générales. Obtenir une clarification écrite du périmètre commercial avant une intégration. | Reporter le connecteur, conserver l'import privé de PGN que le joueur est autorisé à traiter. Aucun mot de passe tiers. |
| [Tablebases Lichess](https://github.com/lichess-org/lila-tablebase) | Serveur AGPL-3.0 ou ultérieure. Vérifier séparément fichiers de tables, conditions API, positions couvertes et interprétation du compteur de coups. | Indiquer approximation moteur hors couverture ou en l'absence de source qualifiée. |
| Parties utilisateur, leçons, annotations historiques et contributions | Distinguer les droits sur les faits, bases, textes, images et traductions. Le dépôt ne fournit pas de registre individuel. Documenter autorisation, diffusion commerciale, durée, territoire, auteur, attribution et retrait. | Usage privé limité ou quarantaine jusqu'à validation. Rédiger des annotations originales. Aucun entraînement de modèle par défaut. |

## Règle de décision

Pour toute source enregistrer propriétaire, URL et version, licence ou autorisation archivée, finalité, attribution, transformations, empreinte, population et biais, règles de rafraîchissement, droit de cache et date de réexamen. Une mise à jour passe par contrôle des colonnes et compteurs, dédoublonnage, relecture des coups, comparaison avec le lot antérieur puis bascule réversible. L'absence de preuve bloque la diffusion du lot concerné.

La voie recommandée conserve le client GPL et finance le service, la validation et la personnalisation. La séparation des composants côté serveur, les droits sur le contenu et tout éventuel changement de licence exigent leur propre analyse. Le projet ne doit pas compter sur une simple frontière HTTP pour régler une question de droits.
