# TimeTravel Agency 🕰️

Site vitrine d'une **agence de voyage dans le temps fictive**, inspiré de l'esthétique Airbnb (grandes photos, cartes arrondies, espacements généreux) avec une typographie éditoriale premium (Bodoni Moda + Jost).

Projet réalisé dans le cadre d'un travail scolaire (ÉCOLE / IA).

## Destinations

| Époque | Voyage | À partir de |
|--------|--------|-------------|
| 🗼 Paris 1889 | Exposition Universelle & Belle Époque | 12 900 € |
| 🦕 Crétacé (-65 M) | Derniers jours des dinosaures | 24 500 € |
| 🖼️ Florence 1504 | Renaissance, âge d'or artistique | 15 800 € |

## Pages

- `index.html` — Landing page (hero, recherche, destinations, étapes, avis, CTA)
- `voyages.html` — Nos voyages (fiches détaillées + filtres par époque)
- `concept.html` — Notre concept (histoire, fonctionnement, sécurité, FAQ)
- `contact.html` — Contact & réservation (formulaire)

## Stack

100 % statique : HTML5 + CSS3 (design system maison) + JavaScript vanilla.
Aucune dépendance, aucun build. Polices via Google Fonts.

## Prévisualiser en local

```bash
python3 server.py
# puis ouvrir http://127.0.0.1:8000
```

Ou avec n'importe quel serveur statique (ex. `npx serve`).

## Déployer sur Vercel

Le site est prêt à déployer tel quel (`vercel.json` inclus : URLs propres + cache des images).

**Option A — CLI :**
```bash
npm i -g vercel
vercel        # déploiement de prévisualisation
vercel --prod # déploiement en production
```

**Option B — GitHub + Vercel :**
1. Pousser ce dossier sur un dépôt GitHub.
2. Sur [vercel.com](https://vercel.com) → *Add New Project* → importer le dépôt.
3. Framework Preset : **Other** (site statique). Cliquer *Deploy*.

## Structure

```
timetravel-agency/
├── index.html · voyages.html · concept.html · contact.html
├── css/style.css        # design system complet
├── js/main.js           # menu, FAQ, favoris, formulaire, scroll reveal
├── assets/              # logo.svg, favicon.svg
├── images/              # photos (Unsplash)
├── vercel.json          # config de déploiement
└── server.py            # serveur de preview local
```

---
*Agence fictive — projet de démonstration.*
