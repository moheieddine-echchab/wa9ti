/**
 * Wa9ti — import / export des données et événements de démonstration.
 *
 * Formats :
 * - JSON Wa9ti : { app: "wa9ti", version: 1, exportedAt, categories, events }
 * - iCalendar (.ics, RFC 5545) : compatible avec la plupart des calendriers.
 */
import { state, saveCategories, emit } from './store.js';
import { validateEvent, normalizeEvent, replaceAllEvents, sortEvents } from './events.js';
import { downloadFile, addDays, toISODate, todayISO } from './utils.js';

export function exportJSON() {
  const payload = {
    app: 'wa9ti',
    version: 1,
    exportedAt: new Date().toISOString(),
    categories: state.categories,
    events: sortEvents(state.events),
  };
  downloadFile(`wa9ti-${todayISO()}.json`, JSON.stringify(payload, null, 2), 'application/json');
}

function icsEscape(text) {
  return String(text || '')
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');
}

function icsDateTime(isoDate, time) {
  return `${isoDate.replaceAll('-', '')}T${time.replace(':', '')}00`;
}

export function buildICS(events = state.events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wa9ti//Calendrier//FR',
    'CALSCALE:GREGORIAN',
  ];
  for (const event of sortEvents(events)) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${event.id}@wa9ti.local`);
    lines.push(`DTSTAMP:${stamp}`);
    if (event.allDay) {
      const nextDay = toISODate(addDays(new Date(`${event.date}T00:00:00`), 1));
      lines.push(`DTSTART;VALUE=DATE:${event.date.replaceAll('-', '')}`);
      lines.push(`DTEND;VALUE=DATE:${nextDay.replaceAll('-', '')}`);
    } else {
      lines.push(`DTSTART:${icsDateTime(event.date, event.start)}`);
      lines.push(`DTEND:${icsDateTime(event.date, event.end)}`);
    }
    lines.push(`SUMMARY:${icsEscape(event.title)}`);
    if (event.location) lines.push(`LOCATION:${icsEscape(event.location)}`);
    if (event.description) lines.push(`DESCRIPTION:${icsEscape(event.description)}`);
    if (event.reminderMinutes != null) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${icsEscape(event.title)}`,
        `TRIGGER:-PT${event.reminderMinutes}M`,
        'END:VALARM',
      );
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function exportICS() {
  downloadFile(`wa9ti-${todayISO()}.ics`, buildICS(), 'text/calendar');
}

/**
 * Importe un fichier JSON Wa9ti. Les événements invalides sont ignorés
 * et comptés. Retourne { imported, skipped } ou lève une erreur lisible.
 */
export async function importJSONFile(file) {
  const text = await file.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error("Ce fichier n'est pas du JSON valide.");
  }
  const rawEvents = Array.isArray(payload) ? payload : payload.events;
  if (!Array.isArray(rawEvents)) {
    throw new Error('Format non reconnu : aucun tableau "events" trouvé.');
  }

  if (Array.isArray(payload.categories) && payload.categories.length) {
    const known = new Set(state.categories.map((c) => c.id));
    for (const category of payload.categories) {
      if (category?.id && category?.name && !known.has(category.id)) {
        state.categories.push({
          id: String(category.id),
          name: String(category.name),
          color: /^#[0-9a-f]{6}$/i.test(category.color || '') ? category.color : '#64748b',
          builtin: false,
        });
      }
    }
    saveCategories();
  }

  const valid = [];
  let skipped = 0;
  for (const raw of rawEvents) {
    if (validateEvent(raw)) skipped++;
    else valid.push(normalizeEvent(raw));
  }
  replaceAllEvents([...state.events, ...valid]);
  emit();
  return { imported: valid.length, skipped };
}

/**
 * Événements de démonstration 100 % fictifs, datés par rapport à aujourd'hui
 * pour toujours illustrer les vues. Ils s'ajoutent aux événements existants.
 */
export function loadDemo() {
  const day = (offset) => toISODate(addDays(new Date(), offset));
  const demo = [
    { title: '[Démo] Réunion d’équipe fictive', date: day(0), start: '10:00', end: '11:00', categoryId: 'travail', location: 'Salle fictive A', reminderMinutes: 15 },
    { title: '[Démo] Séance de sport fictive', date: day(0), start: '18:30', end: '19:30', categoryId: 'sport', reminderMinutes: 30 },
    { title: '[Démo] Cours fictif', date: day(1), start: '09:00', end: '12:00', categoryId: 'etudes', location: 'Amphi fictif' },
    { title: '[Démo] Rendez-vous fictif', date: day(2), start: '14:00', end: '14:45', categoryId: 'sante', reminderMinutes: 60 },
    { title: '[Démo] Anniversaire fictif', date: day(3), allDay: true, categoryId: 'personnel' },
    { title: '[Démo] Atelier fictif', date: day(5), start: '15:00', end: '17:00', categoryId: 'travail' },
    { title: '[Démo] Sortie fictive', date: day(7), start: '11:00', end: '13:00', categoryId: 'personnel' },
  ];
  replaceAllEvents([...state.events, ...demo.map((d) => normalizeEvent(d))]);
  return demo.length;
}

export function clearAll() {
  replaceAllEvents([]);
}
