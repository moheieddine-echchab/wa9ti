/**
 * Wa9ti — vue Agenda : liste chronologique groupée par jour.
 * Sans recherche, elle part du jour de référence (curseur) ;
 * avec une recherche, elle montre tous les résultats, passés compris.
 */
import { state, categoryById } from './store.js';
import { filteredEvents } from './events.js';
import { openEditor } from './editor.js';
import { parseISODate, toISODate, todayISO, formatDateLong, escapeHtml } from './utils.js';

export function renderAgenda(container) {
  const searching = state.query.trim() !== '' || state.categoryFilter !== 'all';
  const from = toISODate(state.cursor);
  const events = filteredEvents().filter((e) => searching || e.date >= from);

  if (!events.length) {
    container.innerHTML = `<div class="agenda-empty">
      <p>${searching ? 'Aucun événement ne correspond à la recherche.' : 'Aucun événement à venir à partir de cette date.'}</p>
    </div>`;
    return;
  }

  const byDay = new Map();
  for (const event of events) {
    if (!byDay.has(event.date)) byDay.set(event.date, []);
    byDay.get(event.date).push(event);
  }

  const today = todayISO();
  let html = '<div class="agenda">';
  for (const [iso, dayEvents] of byDay) {
    html += `<div class="agenda-day ${iso === today ? 'today' : ''}">
      <h4>${formatDateLong(parseISODate(iso))}${iso === today ? ' — aujourd’hui' : ''}</h4>`;
    for (const event of dayEvents) {
      const category = categoryById(event.categoryId);
      const when = event.allDay ? 'Toute la journée' : `${event.start} – ${event.end}`;
      const meta = [category?.name, event.location].filter(Boolean).join(' · ');
      html += `<button type="button" class="agenda-event" data-event-id="${event.id}" style="--chip-color:${category?.color || '#4f46e5'}">
        <span class="when">${when}</span>
        <span class="what"><strong>${escapeHtml(event.title)}</strong>${meta ? `<span>${escapeHtml(meta)}</span>` : ''}</span>
      </button>`;
    }
    html += '</div>';
  }
  html += '</div>';
  container.innerHTML = html;

  container.querySelectorAll('[data-event-id]').forEach((el) => {
    el.addEventListener('click', () => openEditor({ eventId: el.dataset.eventId }));
  });
}
