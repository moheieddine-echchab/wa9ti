/**
 * Wa9ti — modèle d'événement : validation, CRUD, recherche et filtres.
 *
 * Un événement :
 * {
 *   id, title, date ("AAAA-MM-JJ"), start ("HH:MM"), end ("HH:MM"),
 *   allDay (booléen), categoryId, location, description,
 *   reminderMinutes (null ou nombre), createdAt, updatedAt (ISO)
 * }
 */
import { state, saveEvents, emit } from './store.js';
import { uid, timeToMinutes } from './utils.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

/** Valide les données d'un formulaire/import. Retourne un message d'erreur ou null. */
export function validateEvent(data) {
  if (!data || typeof data.title !== 'string' || !data.title.trim()) {
    return 'Le titre est obligatoire.';
  }
  if (!DATE_RE.test(data.date || '')) return 'La date est invalide.';
  if (!data.allDay) {
    if (!TIME_RE.test(data.start || '') || !TIME_RE.test(data.end || '')) {
      return 'Les heures de début et de fin sont invalides.';
    }
    if (timeToMinutes(data.end) <= timeToMinutes(data.start)) {
      return "L'heure de fin doit être après l'heure de début.";
    }
  }
  return null;
}

/** Normalise des données brutes (formulaire ou import) en événement propre. */
export function normalizeEvent(data, existing = null) {
  const now = new Date().toISOString();
  const reminder =
    data.reminderMinutes === '' || data.reminderMinutes == null
      ? null
      : Number(data.reminderMinutes);
  return {
    id: existing?.id || data.id || uid(),
    title: String(data.title).trim(),
    date: data.date,
    start: data.allDay ? '00:00' : data.start,
    end: data.allDay ? '23:59' : data.end,
    allDay: Boolean(data.allDay),
    categoryId: data.categoryId || 'autre',
    location: String(data.location || '').trim(),
    description: String(data.description || '').trim(),
    reminderMinutes: Number.isFinite(reminder) ? reminder : null,
    createdAt: existing?.createdAt || data.createdAt || now,
    updatedAt: now,
  };
}

export function createEvent(data) {
  const event = normalizeEvent(data);
  state.events.push(event);
  saveEvents();
  emit();
  return event;
}

export function updateEvent(id, data) {
  const index = state.events.findIndex((e) => e.id === id);
  if (index === -1) return null;
  const updated = normalizeEvent(data, state.events[index]);
  state.events[index] = updated;
  saveEvents();
  emit();
  return updated;
}

export function deleteEvent(id) {
  const before = state.events.length;
  state.events = state.events.filter((e) => e.id !== id);
  if (state.events.length !== before) {
    saveEvents();
    emit();
    return true;
  }
  return false;
}

export function getEvent(id) {
  return state.events.find((e) => e.id === id) || null;
}

/** Tri chronologique : date, puis journée entière d'abord, puis heure. */
export function sortEvents(events) {
  return [...events].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    return timeToMinutes(a.start) - timeToMinutes(b.start);
  });
}

/** Événements visibles selon la recherche et le filtre de catégorie. */
export function filteredEvents() {
  const query = state.query.trim().toLowerCase();
  return sortEvents(
    state.events.filter((event) => {
      if (state.categoryFilter !== 'all' && event.categoryId !== state.categoryFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = `${event.title} ${event.location} ${event.description}`.toLowerCase();
      return haystack.includes(query);
    }),
  );
}

export function eventsOn(isoDate, events = filteredEvents()) {
  return events.filter((e) => e.date === isoDate);
}

/** Remplace tous les événements (import / démonstration / effacement). */
export function replaceAllEvents(events) {
  state.events = events;
  saveEvents();
  emit();
}
