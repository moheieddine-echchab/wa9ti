/**
 * Wa9ti — vue Mois : grille de 6 semaines commençant le lundi.
 */
import { state, categoryById } from './store.js';
import { filteredEvents, eventsOn } from './events.js';
import { openEditor } from './editor.js';
import { addDays, startOfWeek, toISODate, todayISO, escapeHtml } from './utils.js';

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const MAX_CHIPS = 3;

export function renderMonth(container) {
  const cursor = state.cursor;
  const firstOfMonth = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const gridStart = startOfWeek(firstOfMonth);
  const events = filteredEvents();
  const today = todayISO();

  let html = `<div class="month-weekdays">${WEEKDAYS.map((d) => `<div>${d}</div>`).join('')}</div>`;
  html += '<div class="month-grid">';

  for (let i = 0; i < 42; i++) {
    const day = addDays(gridStart, i);
    const iso = toISODate(day);
    const dayEvents = eventsOn(iso, events);
    const classes = [
      'month-cell',
      day.getMonth() !== cursor.getMonth() ? 'outside' : '',
      iso === today ? 'today' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const chips = dayEvents
      .slice(0, MAX_CHIPS)
      .map((event) => {
        const color = categoryById(event.categoryId)?.color || '#4f46e5';
        const time = event.allDay ? '' : `${event.start} · `;
        return `<button type="button" class="event-chip" data-event-id="${event.id}" style="--chip-color:${color}" title="${escapeHtml(event.title)}">${time}${escapeHtml(event.title)}</button>`;
      })
      .join('');
    const more =
      dayEvents.length > MAX_CHIPS
        ? `<div class="more-events">+ ${dayEvents.length - MAX_CHIPS} autre(s)</div>`
        : '';

    html += `<div class="${classes}" data-date="${iso}" role="button" tabindex="0" aria-label="Créer un événement le ${iso}">
      <span class="month-day-number">${day.getDate()}</span>${chips}${more}
    </div>`;
  }
  html += '</div>';
  container.innerHTML = html;

  container.querySelectorAll('.month-cell').forEach((cell) => {
    const create = () => openEditor({ date: cell.dataset.date });
    cell.addEventListener('click', create);
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target === cell) create();
    });
  });
  container.querySelectorAll('[data-event-id]').forEach((chip) => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditor({ eventId: chip.dataset.eventId });
    });
  });
}
