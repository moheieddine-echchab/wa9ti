# Contribuer à Wa9ti

Merci de votre intérêt pour Wa9ti ! Toute contribution est la bienvenue :
correction de bug, nouvelle fonctionnalité, amélioration de la documentation
ou simple retour d'expérience.

## Principes du projet

1. **100 % local** : aucune donnée utilisateur ne doit quitter le navigateur.
   Pas de compte, pas de serveur obligatoire, pas de télémétrie.
2. **Zéro dépendance, zéro build** : HTML, CSS et JavaScript vanilla
   (modules ES). L'application doit fonctionner en ouvrant `index.html`
   ou via un simple serveur statique.
3. **Vide par défaut** : aucun événement pré-rempli. Les données d'exemple
   doivent être clairement fictives et chargées uniquement sur demande.
4. **Simple d'abord** : une fonctionnalité claire vaut mieux que trois
   options cachées.

## Mettre en place l'environnement

```bash
git clone <url-du-depot> wa9ti
cd wa9ti
python3 -m http.server 8000
# Ouvrir http://localhost:8000
```

Aucune installation supplémentaire n'est nécessaire. Pour vérifier la
syntaxe JavaScript, si Node.js est disponible :

```bash
for f in js/*.js; do node --check "$f"; done
```

## Structure du code

- Un module par responsabilité dans `js/` (voir le README pour la carte).
- Les vues ne manipulent pas directement le `localStorage` : elles passent
  par `store.js` (état) et `events.js` (modèle).
- Toute modification d'état se termine par un `emit()` pour re-rendre l'UI.
- Le CSS est découpé par zone : `base`, `layout`, `calendar`, `components`,
  `responsive`. Les couleurs passent par les variables de `base.css`
  (thèmes clair et sombre).

## Proposer une modification

1. Créez une branche descriptive : `git checkout -b fix/rappel-journee-entiere`
2. Faites des commits petits et explicites (en français ou en anglais).
3. Testez manuellement : création/édition/suppression d'événement,
   les quatre vues, recherche, export puis ré-import JSON, export `.ics`.
4. Vérifiez qu'aucune donnée personnelle ne se glisse dans le code,
   les exemples ou les captures d'écran.
5. Ouvrez une pull request en décrivant le problème résolu et la manière
   de tester.

## Signaler un bug

Ouvrez une issue avec :

- le navigateur et sa version,
- les étapes pour reproduire,
- le comportement attendu et le comportement observé,
- si possible, un export JSON **anonymisé** reproduisant le problème.

## Style

- Indentation : 2 espaces.
- JavaScript : modules ES, `const`/`let`, pas de `var`, commentaires en
  français expliquant le *pourquoi* plutôt que le *quoi*.
- Interface : textes en français, accessibilité (labels, focus visible,
  navigation au clavier) prise en compte dès le départ.
