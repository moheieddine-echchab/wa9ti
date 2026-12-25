/**
 * Wa9ti — état de l'application et persistance locale.
 *
 * Tout vit dans le localStorage du navigateur, sous trois clés versionnées.
 * Aucune donnée n'est envoyée sur un réseau.
 */

const KEYS = {
  events: 'wa9ti.events.v1',
  categories: 'wa9ti.categories.v1',
  settings: 'wa9ti.settings.v1',
};

/** Catégories génériques proposées au premier lancement (modifiables). */
export const DEFAULT_CATEGORIES = [
  { id: 'personnel', name: 'Personnel', color: '#4f46e5', builtin: true },
  { id: 'travail', name: 'Travail', color: '#0ea5e9', builtin: true },
  { id: 'etudes', name: 'Études', color: '#f59e0b', builtin: true },
  { id: 'sante', name: 'Santé', color: '#10b981', builtin: true },
  { id: 'sport', name: 'Sport', color: '#ef4444', builtin: true },
  { id: 'autre', name: 'Autre', color: '#8b5cf6', builtin: true },
];

export const state = {
  events: [],
  categories: [],
  view: 'month', // 'month' | 'week' | 'day' | 'agenda'
  cursor: new Date(), // date de référence de la période affichée
  query: '',
  categoryFilter: 'all',
  theme: 'light',
};

const listeners = new Set();

/** S'abonner aux changements d'état. Retourne une fonction de désabonnement. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit() {
  for (const fn of listeners) fn(state);
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage plein ou indisponible : l'app continue en mémoire.
  }
}

/** Charge l'état depuis le localStorage. Le calendrier démarre vide. */
export function loadState() {
  const events = readJSON(KEYS.events, []);
  state.events = Array.isArray(events) ? events : [];

  const categories = readJSON(KEYS.categories, null);
  state.categories =
    Array.isArray(categories) && categories.length ? categories : structuredClone(DEFAULT_CATEGORIES);

  const settings = readJSON(KEYS.settings, {});
  if (['month', 'week', 'day', 'agenda'].includes(settings.view)) state.view = settings.view;
  if (settings.theme === 'dark' || settings.theme === 'light') state.theme = settings.theme;
}

export function saveEvents() {
  writeJSON(KEYS.events, state.events);
}

export function saveCategories() {
  writeJSON(KEYS.categories, state.categories);
}

export function saveSettings() {
  writeJSON(KEYS.settings, { view: state.view, theme: state.theme });
}

export function categoryById(id) {
  return state.categories.find((c) => c.id === id) || state.categories[state.categories.length - 1];
}

/** Ajoute une catégorie personnalisée. Retourne la catégorie créée. */
export function addCategory(name, color) {
  const category = {
    id: `cat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    color,
    builtin: false,
  };
  state.categories.push(category);
  saveCategories();
  emit();
  return category;
}

/**
 * Supprime une catégorie personnalisée.
 * Ses événements sont réassignés à « Autre » (ou à la première catégorie).
 */
export function removeCategory(id) {
  const target = state.categories.find((c) => c.id === id);
  if (!target || target.builtin) return false;
  const fallback = state.categories.find((c) => c.id === 'autre') || state.categories[0];
  for (const event of state.events) {
    if (event.categoryId === id) event.categoryId = fallback.id;
  }
  state.categories = state.categories.filter((c) => c.id !== id);
  if (state.categoryFilter === id) state.categoryFilter = 'all';
  saveCategories();
  saveEvents();
  emit();
  return true;
}
