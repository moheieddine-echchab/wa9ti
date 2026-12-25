# Wa9ti — Calendrier personnel libre et 100 % local

**Wa9ti** (prononcé « wakti », « mon temps ») est une application de calendrier
simple, rapide et respectueuse de la vie privée. Elle fonctionne entièrement
dans le navigateur : **aucun compte, aucun serveur, aucune donnée envoyée sur
le réseau**. Vos événements sont stockés localement, sur votre appareil.

Le calendrier démarre **vide** : c'est vous qui le remplissez.

![Licence MIT](https://img.shields.io/badge/licence-MIT-blue.svg)
![Sans dépendance](https://img.shields.io/badge/d%C3%A9pendances-aucune-brightgreen.svg)
![100 % local](https://img.shields.io/badge/donn%C3%A9es-100%25%20locales-orange.svg)

## Fonctionnalités

- **Quatre vues** : Mois, Semaine, Jour et Agenda (liste chronologique)
- **Événements complets** : titre, date, heures de début/fin ou journée
  entière, lieu, description, catégorie, rappel
- **Catégories en couleur** : six catégories par défaut (Personnel, Travail,
  Études, Santé, Sport, Autre), plus vos catégories personnalisées
- **Recherche et filtre** : plein texte (titre, lieu, description) et filtre
  par catégorie, appliqués à toutes les vues
- **Rappels** : notification dans la page et, avec votre autorisation,
  notification système — tant que l'application reste ouverte
- **Import / export** :
  - JSON (sauvegarde et restauration complète, catégories incluses)
  - iCalendar `.ics` (compatible avec la plupart des calendriers)
- **Statistiques** : total, semaine et mois affichés, événements à venir,
  répartition par catégorie, prochain événement
- **Raccourcis clavier** : `N` nouvel événement, `T` aujourd'hui,
  `M`/`S`/`J`/`A` changer de vue, `←`/`→` naviguer, `/` rechercher,
  `Échap` fermer, `?` aide
- **Thème clair / sombre**, interface responsive (mobile et bureau)
- **Démonstration fictive** optionnelle, en un clic, pour découvrir
  l'interface — le calendrier reste vide par défaut

## Démarrage rapide

Aucune installation, aucune compilation. Il suffit d'un navigateur moderne.

### Option 1 — Ouvrir le fichier

Téléchargez le dépôt puis ouvrez `index.html` dans votre navigateur.

> Remarque : les modules JavaScript (`type="module"`) exigent parfois un
> serveur local selon le navigateur. Si la page reste blanche en ouvrant le
> fichier directement, utilisez l'option 2.

### Option 2 — Petit serveur local (recommandé)

```bash
git clone <url-du-depot> wa9ti
cd wa9ti
python3 -m http.server 8000
```

Puis ouvrez <http://localhost:8000> dans votre navigateur.

## Vos données

- Stockage : `localStorage` du navigateur, sous les clés
  `wa9ti.events.v1`, `wa9ti.categories.v1` et `wa9ti.settings.v1`.
- Rien ne quitte votre appareil : pas de compte, pas de télémétrie,
  pas de requête réseau.
- **Pensez à exporter régulièrement en JSON** (bouton « Exporter en JSON ») :
  effacer les données du navigateur efface aussi le calendrier.
- L'import JSON ajoute les événements du fichier à ceux déjà présents et
  ignore proprement les entrées invalides.

## Structure du projet

```
wa9ti/
├── index.html            # Page unique de l'application
├── css/
│   ├── base.css          # Variables, thèmes clair/sombre, base
│   ├── layout.css        # Barre supérieure, barre latérale, mise en page
│   ├── calendar.css      # Vues Mois / Semaine / Jour / Agenda
│   ├── components.css    # Boutons, formulaires, modales, statistiques
│   └── responsive.css    # Adaptation mobile
├── js/
│   ├── app.js            # Point d'entrée, rendu, navigation, statistiques
│   ├── store.js          # État global et persistance localStorage
│   ├── events.js         # Modèle d'événement, validation, CRUD, filtres
│   ├── editor.js         # Fenêtre d'ajout / modification d'événement
│   ├── views-month.js    # Vue Mois
│   ├── views-week.js     # Vues Semaine et Jour (grille horaire)
│   ├── views-agenda.js   # Vue Agenda
│   ├── search.js         # Recherche et filtre par catégorie
│   ├── io.js             # Export/import JSON, export .ics, démonstration
│   ├── reminders.js      # Rappels pendant que l'app est ouverte
│   └── utils.js          # Dates, formatage, utilitaires
├── README.md
├── CONTRIBUTING.md
├── CHANGELOG.md
└── LICENSE
```

Vanilla JavaScript (modules ES), HTML et CSS uniquement : **zéro dépendance,
zéro étape de build**.

## Limites connues

- Les rappels ne fonctionnent que lorsque l'application est ouverte
  (pas de service worker ni de notifications push).
- Pas d'événements récurrents pour le moment (contributions bienvenues !).
- Les données sont liées au navigateur et à l'appareil utilisés ;
  utilisez l'export JSON pour les transférer.

## Contribuer

Les contributions sont les bienvenues : voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE) — libre d'utilisation, de modification et de redistribution.
