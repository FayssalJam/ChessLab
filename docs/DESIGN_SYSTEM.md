# Direction artistique et système de design

[Plan](README.md) · [Cartographie](UX_MAP.md)

## Parti pris

Un carnet d'étude où l'échiquier occupe le premier plan. Garder la signature de ChessLab, le tronc lumineux, les branches en miroir et la relation visuelle entre arbre et plateau. Réserver les lueurs au curseur actif, alléger les reflets des sphères et supprimer le bruit autour des exercices. Les mondes sont illustrés par rayons, cases, trajectoires et géométrie des pièces. Les noms français priment sur les emblèmes.

## Tokens proposés

| Usage | Sombre | Clair | Règle |
|---|---|---|---|
| Fond / surface | `#0B0D12` / `#161A23` | `#F5F6F2` / `#FFFFFF` | Surfaces opaques pour texte et chiffres |
| Texte / secondaire | `#E8EAF0` / `#AEB8CA` | `#14202B` / `#475569` | Pas de texte fin en transparence |
| Action et ligne choisie | `#4ADE80` | `#12643C` | Encre `#06210F` sur bouton sombre à fond vert, blanc sur vert profond en thème clair |
| Cohorte cible / focus | `#B9B8FF` | `#5041A4` | Tracé double ou pointillé et lettre B |
| Vigilance | `#F9CA67` | `#845000` | Triangle et explication |
| Erreur | `#FF92A7` | `#A52342` | Icône et correction proposée |
| Cases du plateau | `#DFE4D9` / `#65857B` | mêmes bases | Contrôler pièces, dernier coup, menace, sélection et coordonnées aux deux orientations |

Propositions à tester sur les surfaces réelles. Double contour contrastant pour une sélection sur cases claires et foncées. Les nuances historiques du score restent une information secondaire, doublée par la valeur et le camp. Vérifier les états composés, notamment les flèches superposées.

**Typographie.** Priorité aux polices système locales avec variantes numériques tabulaires. Conserver l'esprit d'Inter pour la lecture, Space Grotesk pour les titres, JetBrains Mono pour FEN et code si fichiers et licences qualifiés localement. Échelle 32/38 pour titre de page, 24/30 section, 18/26 sous-titre, 16/24 corps, 14/20 métadonnées. SAN en caractères latins et indication du trait, pictogramme de pièce optionnel. Corps limité à 65 caractères par ligne dans une leçon.

**Grille.** Pas de 4 px, espaces 4/8/12/16/24/32/48. Rayons 8 px pour commandes et 14 px pour surfaces. Bordure sobre, une seule action principale visible par étape. Icônes de trait 20 ou 24 px et libellé accessible. Cibles tactiles visées de 44 × 44 px.

## Trois compositions de référence

```text
Aujourd'hui                       Étude sur ordinateur
────────────────────────────      ────────────────────────────────────────────
Prochaine séance · 10 min         Chemin actif      Cohorte A   Comparer à B
Vérifier les défenseurs           ┌──────────────┐  Étude / Liste / Arbre
Pourquoi ce choix ?               │              │  Trait et source
[Commencer]  Changer la durée     │  Échiquier   │  Coup   n/N   W/D/B   Analyse
                                  │              │  Variante et plan
Révisions     Dernière preuve     └──────────────┘  [Ajouter]   S'entraîner
Monde en cours   Ouvertures       Historique, retour au dernier embranchement

Exercice sur mobile
────────────────────────────
Quitter       Étape en cours
Consigne et trait
┌──────────────────────────┐
│        Échiquier         │
└──────────────────────────┘
Saisie SAN ou cases
Indice            [Valider]
Correction après réponse
```

Au-delà de 1 199 px, navigation verticale, plateau carré 480–720 px et colonne d'étude indépendante. De 768 à 1 199 px, réduire la navigation, comparer par bascule si les deux colonnes n'ont plus la place nécessaire. Sous 768 px, une colonne, plateau ajusté à la largeur et à la hauteur disponible, détails sous le jeu. À 320 px ou zoom important, garder les commandes lisibles et limiter le défilement horizontal aux éléments réellement bidimensionnels.

## Composants et états

| Composant | Comportement attendu |
|---|---|
| Action, champ, dialogue | Repos, survol, focus visible, pressé, attente, désactivé avec raison, erreur liée au champ. Rendre le focus à la fermeture |
| Plateau universel | Exploration, lecture, exercice, analyse, visualisation masquée. Sélection au clic, toucher, glisser, clavier et saisie SAN/UCI. Promotion à quatre choix avec annulation. Aucun indice parasite en test |
| Arbre et tableau | Tronc actif plus épais, transposition avec lien, inconnu en tirets. Parcours clavier et liste équivalente, infobulles accessibles au focus |
| Carte de progression | Région, objectifs, acquis, révision, incertitude et branche de soutien. Vue liste équivalente au zoom et à la carte |
| Carte de preuve | Fait, interprétation, effectif, contexte, date et prochaine action. Aucun radar rempli pour une dimension inconnue |
| Bilan et coach | Une question à la fois, variante vérifiée rejouable, aide identifiée, signalement et annulation disponibles |

**Mouvement et accessibilité.** Transitions de 120–180 ms, préserver la préférence de réduction de mouvement et éviter le recentrage automatique pendant la lecture. Cible [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), texte usuel 4,5:1 et éléments informatifs non textuels 3:1. Annoncer trait, coup, promotion et feedback via une zone de statut, sans lire chaque profondeur moteur. Tester au clavier seul, lecteur d'écran, contrastes forcés, agrandissement et daltonisme. Un mode aveugle masque la même information pour chaque modalité et propose une activité alternative accessible.
