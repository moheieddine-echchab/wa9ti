# Journal des modifications

Toutes les modifications notables de Wa9ti sont consignées dans ce fichier.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)
et le projet adhère au [versionnage sémantique](https://semver.org/lang/fr/).

## [Non publié]

### À venir

- Événements récurrents (quotidien, hebdomadaire, mensuel)
- Import de fichiers `.ics`
- Glisser-déposer des événements entre les jours

## [1.0.0] - 2026-12-25

### Ajouté

- Vues Mois, Semaine, Jour et Agenda, semaines commençant le lundi
- Création, modification et suppression d'événements (titre, date, heures
  ou journée entière, lieu, description, catégorie, rappel)
- Catégories en couleur : six catégories par défaut et catégories
  personnalisées ajoutables/supprimables
- Recherche plein texte et filtre par catégorie sur toutes les vues
- Persistance locale via `localStorage` — calendrier vide au premier lancement
- Export JSON (sauvegarde complète) et import JSON avec validation
- Export iCalendar `.ics` avec alarmes de rappel
- Rappels dans la page et notifications système pendant que l'app est ouverte
- Statistiques : total, semaine/mois affichés, à venir, répartition par
  catégorie, prochain événement
- Raccourcis clavier et fenêtre d'aide (`?`)
- Thème clair / sombre et interface responsive
- Bouton de démonstration avec des événements fictifs clairement étiquetés
