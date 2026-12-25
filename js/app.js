/**
 * Wa9ti — point d'entrée : initialisation, rendu, navigation,
 * statistiques, panneau des catégories et raccourcis clavier.
 */
import {
  state, loadState, subscribe, emit, saveSettings,
  addCategory, removeCategory,
} from './store.js';
import { sortEvents } from './events.js';
import { initEditor, openEditor, closeEditor, isEditorOpen } from './editor.js';
import { renderMonth } from './views-month.js';
import { renderWeek, renderDay } from './views-week.js';
import { renderAgenda } from './views-agenda.js';
import { initSearch, renderSearchControls } from './search.js';
import { exportJSON, exportICS, importJSONFile, loadDemo, clearAll } from './io.js';
import { startReminders, requestNotificationPermission } from './reminders.js';
import {
  addDays, addMonths, startOfWeek, toISODate, todayISO,
  formatMonth, formatDateLong, formatDayShort, escapeHtml,
} from './utils.js';

const $ = (id) => document.getElementById(id);

/* ---------------- Toasts ---------------- */
function toast(title, message = '') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<strong>${escapeHtml(title)}</strong>${message ? escapeHtml(message) : ''}`;
  $('toasts').appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

/* ---------------- Titre de la période ---------------- */
function periodTitle() {
  const cursor = state.cursor;
  if (state.view === 'month') return formatMonth(cursor);
  if (state.view === 'day') return formatDateLong(cursor);
  if (state.view === 'week') {
    const monday = startOfWeek(cursor);
    const sunday = addDays(monday, 6);
    return `${formatDayShort(monday)} – ${formatDayShort(sunday)} ${sunday.getFullYear()}`;
  }
  return `À partir du ${formatDayShort(cursor)}`;
}

/* ---------------- Statistiques ---------------- */
function renderStats() {
  const events = state.events;
  const monday = toISODate(startOfWeek(state.cursor));
  const sunday = toISODate(addDays(startOfWeek(state.cursor), 6));
  const monthPrefix = toISODate(state.cursor).slice(0, 7);
  const today = todayISO();

  const thisWeek = events.filter((e) => e.date >= monday && e.date <= sunday).length;
  const thisMonth = events.filter((e) => e.date.startsWith(monthPrefix)).length;
  const upcoming = sortEvents(events.filter((e) => e.date >= today))[0];

  const maxCount = Math.max(1, ...state.categories.map(
    (c) => events.filter((e) => e.categoryId === c.id).length,
  ));
  const bars = state.categories
    .map((category) => {
      const count = events.filter((e) => e.categoryId === category.id).length;
      return `<div class="stat-bar-row">
        <span>${escapeHtml(category.name)}</span>
        <span class="stat-bar"><i style="width:${(count / maxCount) * 100}%;background:${category.color}"></i></span>
        <span>${count}</span>
      </div>`;
    })
    .join('');

  $('stats').innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><strong>${events.length}</strong><span>événement(s) au total</span></div>
      <div class="stat-card"><strong>${thisWeek}</strong><span>cette semaine affichée</span></div>
      <div class="stat-card"><strong>${thisMonth}</strong><span>ce mois affiché</span></div>
      <div class="stat-card"><strong>${events.filter((e) => e.date >= today).length}</strong><span>à venir</span></div>
    </div>
    ${bars}
    <p class="next-event">${upcoming
      ? `Prochain : <strong>${escapeHtml(upcoming.title)}</strong> — ${formatDayShort(new Date(`${upcoming.date}T00:00:00`))}${upcoming.allDay ? '' : ` à ${upcoming.start}`}`
      : 'Aucun événement à venir.'}</p>`;
}

/* ---------------- Panneau des catégories ---------------- */
function renderCategories() {
  $('category-list').innerHTML = state.categories
    .map((category) => {
      const count = state.events.filter((e) => e.categoryId === category.id).length;
      const remove = category.builtin
        ? ''
        : `<button type="button" class="category-delete" data-remove-category="${category.id}" aria-label="Supprimer la catégorie ${escapeHtml(category.name)}">✕</button>`;
      return `<li>
        <span class="category-dot" style="background:${category.color}"></span>
        <span>${escapeHtml(category.name)}</span>
        <span class="category-count">${count}</span>${remove}
      </li>`;
    })
    .join('');

  document.querySelectorAll('[data-remove-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (confirm('Supprimer cette catégorie ? Ses événements passeront dans « Autre ».')) {
        removeCategory(btn.dataset.removeCategory);
        toast('Catégorie supprimée.');
      }
    });
  });
}

/* ---------------- Rendu principal ---------------- */
const RENDERERS = { month: renderMonth, week: renderWeek, day: renderDay, agenda: renderAgenda };

function render() {
  document.documentElement.dataset.theme = state.theme;
  $('btn-theme').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  $('period-title').textContent = periodTitle();
  document.querySelectorAll('.view-switcher [data-view]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.view === state.view));
  });
  $('empty-state').hidden = state.events.length > 0;
  RENDERERS[state.view]($('calendar'));
  renderCategories();
  renderStats();
  renderSearchControls();
}

/* ---------------- Navigation ---------------- */
function movePeriod(direction) {
  if (state.view === 'month') state.cursor = addMonths(state.cursor, direction);
  else if (state.view === 'week') state.cursor = addDays(state.cursor, 7 * direction);
  else if (state.view === 'agenda') state.cursor = addDays(state.cursor, 30 * direction);
  else state.cursor = addDays(state.cursor, direction);
  emit();
}

function goToday() {
  state.cursor = new Date();
  emit();
}

function setView(view) {
  state.view = view;
  saveSettings();
  emit();
}

/* ---------------- Raccourcis clavier ---------------- */
function initShortcuts() {
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

    if (e.key === 'Escape') {
      if (isEditorOpen()) closeEditor();
      $('help-overlay').hidden = true;
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

    switch (e.key.toLowerCase()) {
      case 'n': openEditor(); break;
      case 't': goToday(); break;
      case 'm': setView('month'); break;
      case 's': setView('week'); break;
      case 'j': setView('day'); break;
      case 'a': setView('agenda'); break;
      case 'arrowleft': movePeriod(-1); break;
      case 'arrowright': movePeriod(1); break;
      case '/':
        e.preventDefault();
        $('search-input').focus();
        break;
      case '?': $('help-overlay').hidden = false; break;
      default: break;
    }
  });
}

/* ---------------- Initialisation ---------------- */
function init() {
  loadState();
  subscribe(render);
  initEditor((message) => toast(message));
  initSearch();
  initShortcuts();

  $('btn-prev').addEventListener('click', () => movePeriod(-1));
  $('btn-next').addEventListener('click', () => movePeriod(1));
  $('btn-today').addEventListener('click', goToday);
  $('btn-new').addEventListener('click', () => openEditor());
  $('btn-empty-new').addEventListener('click', () => openEditor());
  document.querySelectorAll('.view-switcher [data-view]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  $('btn-theme').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveSettings();
    emit();
  });

  $('btn-help').addEventListener('click', () => { $('help-overlay').hidden = false; });
  $('help-close').addEventListener('click', () => { $('help-overlay').hidden = true; });
  $('help-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) $('help-overlay').hidden = true;
  });

  $('category-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('category-name').value.trim();
    if (!name) return;
    addCategory(name, $('category-color').value);
    $('category-name').value = '';
    toast('Catégorie ajoutée.', name);
  });

  $('btn-export-json').addEventListener('click', () => {
    exportJSON();
    toast('Export JSON téléchargé.');
  });
  $('btn-export-ics').addEventListener('click', () => {
    exportICS();
    toast('Export .ics téléchargé.', 'Importable dans la plupart des applications de calendrier.');
  });
  $('btn-import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { imported, skipped } = await importJSONFile(file);
      toast('Import terminé.', `${imported} événement(s) importé(s)${skipped ? `, ${skipped} ignoré(s) (invalides)` : ''}.`);
    } catch (error) {
      toast("Échec de l'import.", error.message);
    }
  });

  const loadDemoAndToast = () => {
    const count = loadDemo();
    toast('Démonstration chargée.', `${count} événements fictifs ajoutés. Supprimez-les à tout moment avec « Tout effacer ».`);
  };
  $('btn-demo').addEventListener('click', loadDemoAndToast);
  $('btn-empty-demo').addEventListener('click', loadDemoAndToast);

  $('btn-clear').addEventListener('click', () => {
    if (!state.events.length) {
      toast('Le calendrier est déjà vide.');
      return;
    }
    if (confirm(`Effacer définitivement les ${state.events.length} événement(s) ? Pensez à exporter avant.`)) {
      clearAll();
      toast('Calendrier effacé.');
    }
  });

  $('btn-reminders').addEventListener('click', async () => {
    toast('Rappels', await requestNotificationPermission());
  });

  startReminders((title, message) => toast(title, message));
  render();
}

init();
