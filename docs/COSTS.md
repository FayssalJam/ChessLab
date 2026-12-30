# Coûts techniques et capacité de réalisation

[Plan](README.md) · [Roadmap](PRODUCT_ROADMAP.md) · [Modèle économique](BUSINESS_MODEL.md)

**Ordre de grandeur de décision.** Dans le scénario de travail à 1 000 utilisateurs actifs mensuels, prévoir **223,90 USD par mois** pour les postes modélisés, réserve opérationnelle incluse. Ce calcul ne prédit ni la fréquentation ni la capacité des machines. Les salaires et la production pédagogique sont chiffrés à part. Aucune dépense engagée.

## Exploitation mensuelle

Comparateur tarifaire relevé le 30 décembre 2026, hors taxes, remises, change et variations régionales. Fournisseurs illustratifs sans engagement contractuel. Refaire le devis avant achat.

| Poste | Base de calcul vérifiable |
|---|---|
| Application et calcul | [DigitalOcean Basic Droplets](https://www.digitalocean.com/pricing/droplets) à 12 USD pour 2 Gio/1 vCPU, 24 USD pour 4 Gio/2 vCPU ou 48 USD pour 8 Gio/4 vCPU. CPU partagés, disponibilité effective du calcul à mesurer. |
| PostgreSQL | [PostgreSQL Standard Basic](https://www.digitalocean.com/pricing/managed-databases) à 15,15 / 30,45 / 60,90 USD pour 1 / 2 / 4 Gio. Provision conservatrice supplémentaire à 0,215 USD/Gio pour 10 / 30 / 60 Gio, à rapprocher du stockage déjà inclus dans le devis régional. |
| Objets | [Spaces](https://www.digitalocean.com/pricing/spaces-object-storage) à 5 USD par mois, hypothèse de stockage et trafic dans le forfait de base. |
| IA | [Grille Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), référence Claude Haiku 4.5 en tarif standard, 1 USD par million de jetons d'entrée et 5 USD par million de sortie. Mesurer la qualité avant sélection. |
| Réserve d'exploitation | Hypothèse interne de 25 / 80 / 250 USD pour préproduction intermittente, sauvegardes additionnelles, domaine, e-mail, supervision, transit et équilibrage éventuel. À remplacer par devis. Aucun SLA couvert par hypothèse. |

Un appel standard modélisé contient 2 000 jetons en entrée, outils compris, et 500 en sortie. Coût = (2 000 × 1 + 500 × 5) / 1 000 000 = **0,0045 USD**. Compter les appels réels facturés, relances et contrôles inclus, pas les conversations. Aucun bénéfice de cache supposé.

| USD par mois | Pilote | Bêta élargie | Sensibilité à l'échelle |
|---|---:|---:|---:|
| Actifs mensuels hypothétiques | 100 | 1 000 | 10 000 |
| Appels moyens par actif | 4 | 12 | 20 |
| Web, API et worker | 2 × 12 = 24 | 2 × 24 = 48 | 4 × 48 = 192 |
| PostgreSQL et provision disque | 17,30 | 36,90 | 73,80 |
| Objets | 5 | 5 | 5 |
| Réserve d'exploitation | 25 | 80 | 250 |
| Sous-total hors IA | 71,30 | 169,90 | 520,80 |
| Appels IA | 1,80 | 54 | 900 |
| **Total** | **73,10** | **223,90** | **1 420,80** |
| Avec marge supplémentaire de 20 % | 87,72 | 268,68 | 1 704,96 |

**Sensibilité.** À 1 000 actifs, dix appels supplémentaires par actif ajoutent 45 USD par mois. Doubler uniquement la sortie de 500 à 1 000 jetons ajoute 30 USD pour 12 000 appels. Un modèle cinq fois plus cher à usage égal porte le total central à 439,90 USD. Ces marges justifient un plafond par compte et par fonctionnalité ainsi qu'un repli sur les explications validées.

**Dimensionnement CPU.** Partir de la mesure de secondes CPU par position, par profondeur et par version. Exemple de charge à tester, 1 000 actifs × 5 parties × 20 positions ciblées × 2 secondes CPU = 200 000 secondes, soit 55,6 heures CPU mensuelles. À 20 secondes, 555,6 heures. Un vCPU utilisé à 50 % sur 30 jours représente 360 heures théoriques. Les pics, le partage du CPU, les nouvelles tentatives et la profondeur rendent indispensable un test de file. Laisser l'exploration interactive sur l'appareil, borner la réanalyse serveur et dimensionner les workers à partir de la latence mesurée.

**Volumes.** Estimer séparément nombre de parties × occurrences × octets indexés, tentatives × preuves et instantanés distincts × lignes de coups. Mesurer par échantillon après import, extrapoler sur la durée de conservation et ajouter les sauvegardes. Contrôler chaque semaine capacité, taux de cache, coût réel par activité, profondeur et facture. Pas de réplication mondiale des parties.

## Investissement jusqu'à la phase 6

Hypothèse de planification pour une petite équipe, après validation des fondations. Les taux ci-dessous sont des hypothèses budgétaires internes en EUR hors taxes, à confronter aux devis de l'équipe. Travaux éditoriaux en parallèle du produit. Chaque rôle doit disposer de la capacité réservée.

| Travail | Construction de la charge | Fourchette indicative |
|---|---|---:|
| Développement et exploitation | Deux ingénieurs × 4 jours productifs par semaine × 29–40 semaines = 232–320 jours à 500–800 EUR | 116 000–256 000 EUR |
| Conception UX et QA dédiée | 2 jours cumulés par semaine × 29–40 = 58–80 jours à 450–750 EUR | 26 100–60 000 EUR |
| Curriculum, production et contrôle indépendant | 100 objectifs × 0,5–1 h, 20 leçons × 6–10 h et 240 positions × 1–2 h, soit 410–780 h arrondies à 59–112 jours de 7 h à 350–650 EUR | 20 650–72 800 EUR |
| **Total de réalisation valorisé** | Fourchette basse × taux bas et fourchette haute × taux haut | **162 750–388 800 EUR** |

Cette valorisation inclut le travail même s'il est assuré par le fondateur. La trésorerie externe peut être moindre. Le premier jalon de deux semaines représente 16 jours d'ingénierie et 4 jours UX/QA, soit 9 800–15 800 EUR aux taux retenus, hors revue juridique et contenu. Il est inclus dans la fourchette.

**Incertitudes fortes.** Capacité réelle de l'équipe, migration des variantes, droits sur les sources, contrôle des exercices et de l'IA. Hors chiffrage, direction produit du fondateur, accompagnement juridique et conformité, audit externe, acquisition, assistance commerciale, frais de paiement, licences négociées, support permanent, haute disponibilité garantie, applications natives et localisation. Les coûts d'exploitation et de développement restent dans leurs devises d'origine.

**Réestimer** à la fin de la première itération, après une leçon complète et après une semaine de charge pilote. Si un seul ingénieur est disponible à quatre jours productifs par semaine, la seule charge technique représente environ 58–80 semaines. Arbitrer le périmètre et le financement par jalon.
