/**
 * Wa9ti — éditeur d'événement (fenêtre modale d'ajout / modification).
 */
import { state } from './store.js';
import { createEvent, updateEvent, deleteEvent, getEvent, validateEvent } from './events.js';
import { toISODate, timeToMinutes, minutesToTime } from './utils.js';

const $ = (id) => document.getElementById(id);
let onSaved = () => {};
let lastFocused = null;

function fillCategoryOptions(selectedId) {
  const select = $('field-category');
  select.innerHTML = state.categories
    .map((c) => `<option value="${c.id}">${c.name.replaceAll('<', '&lt;')}</option>`)
    .join('');
  if (selectedId) select.value = selectedId;
}

function syncTimeRow() {
  $('time-row').style.display = $('field-allday').checked ? 'none' : '';
}

function showError(message) {
  const el = $('editor-error');
  el.textContent = message || '';
  el.hidden = !message;
}

/**
 * Ouvre l'éditeur.
 * - openEditor() : nouvel événement aujourd'hui.
 * - openEditor({ date, start }) : nouvel événement pré-rempli.
 * - openEditor({ eventId }) : modification d'un événement existant.
 */
export function openEditor({ eventId = null, date = null, start = null } = {}) {
  lastFocused = document.activeElement;
  const existing = eventId ? getEvent(eventId) : null;

  $('editor-title').textContent = existing ? "Modifier l'événement" : 'Nouvel événement';
  $('field-id').value = existing?.id || '';
  $('field-title').value = existing?.title || '';
  $('field-date').value = existing?.date || date || toISODate(new Date());
  $('field-allday').checked = Boolean(existing?.allDay);
  $('field-start').value = existing && !existing.allDay ? existing.start : start || '09:00';
  $('field-end').value =
    existing && !existing.allDay
      ? existing.end
      : minutesToTime(timeToMinutes(start || '09:00') + 60);
  fillCategoryOptions(existing?.categoryId || state.categories[0]?.id);
  $('field-reminder').value =
    existing?.reminderMinutes == null ? '' : String(existing.reminderMinutes);
  $('field-location').value = existing?.location || '';
  $('field-description').value = existing?.description || '';
  $('editor-delete').hidden = !existing;
  showError('');
  syncTimeRow();

  $('editor-overlay').hidden = false;
  $('field-title').focus();
}

export function closeEditor() {
  $('editor-overlay').hidden = true;
  if (lastFocused?.focus) lastFocused.focus();
}

export function isEditorOpen() {
  return !$('editor-overlay').hidden;
}

/** Branche les écouteurs du formulaire. `callback(message)` après chaque action. */
export function initEditor(callback) {
  onSaved = callback;

  $('field-allday').addEventListener('change', syncTimeRow);
  $('editor-close').addEventListener('click', closeEditor);
  $('editor-cancel').addEventListener('click', closeEditor);
  $('editor-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeEditor();
  });

  $('editor-delete').addEventListener('click', () => {
    const id = $('field-id').value;
    if (id && confirm('Supprimer définitivement cet événement ?')) {
      deleteEvent(id);
      closeEditor();
      onSaved('Événement supprimé.');
    }
  });

  $('editor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      title: $('field-title').value,
      date: $('field-date').value,
      allDay: $('field-allday').checked,
      start: $('field-start').value,
      end: $('field-end').value,
      categoryId: $('field-category').value,
      reminderMinutes: $('field-reminder').value,
      location: $('field-location').value,
      description: $('field-description').value,
    };
    const error = validateEvent(data);
    if (error) {
      showError(error);
      return;
    }
    const id = $('field-id').value;
    if (id) updateEvent(id, data);
    else createEvent(data);
    closeEditor();
    onSaved(id ? 'Événement mis à jour.' : 'Événement créé.');
  });
}
