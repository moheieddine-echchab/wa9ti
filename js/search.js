/**
 * Wa9ti — recherche plein texte et filtre par catégorie.
 * Les deux s'appliquent à toutes les vues (voir filteredEvents dans events.js).
 */
import { state, emit } from './store.js';
import { filteredEvents } from './events.js';
import { escapeHtml } from './utils.js';

/** Branche le champ de recherche et le sélecteur de catégorie. */
export function initSearch() {
  const input = document.getElementById('search-input');
  const select = document.getElementById('category-filter');

  input.addEventListener('input', () => {
    state.query = input.value;
    emit();
  });
  select.addEventListener('change', () => {
    state.categoryFilter = select.value;
    emit();
  });
}

/** Met à jour les options du filtre et le résumé, sans perdre la sélection. */
export function renderSearchControls() {
  const select = document.getElementById('category-filter');
  const current = state.categoryFilter;
  select.innerHTML =
    '<option value="all">Toutes les catégories</option>' +
    state.categories
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
      .join('');
  select.value = state.categories.some((c) => c.id === current) ? current : 'all';
  state.categoryFilter = select.value;

  const summary = document.getElementById('filter-summary');
  const active = state.query.trim() !== '' || state.categoryFilter !== 'all';
  summary.textContent = active
    ? `${filteredEvents().length} événement(s) correspondent au filtre.`
    : '';
}
