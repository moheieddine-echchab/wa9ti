/**
 * Wa9ti — vues Semaine et Jour : grille horaire 00:00 → 24:00,
 * événements positionnés à leur heure, chevauchements en colonnes.
 */
import { state, categoryById } from './store.js';
import { filteredEvents, eventsOn } from './events.js';
import { openEditor } from './editor.js';
import {
  addDays, startOfWeek, toISODate, todayISO, escapeHtml,
  timeToMinutes, minutesToTime, pad,
} from './utils.js';

const HOUR_HEIGHT = 48; // doit correspondre à --hour-height dans base.css

/** Répartit les événements qui se chevauchent en colonnes côte à côte. */
function layoutOverlaps(events) {
  const sorted = [...events].sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start),
  );
  const placed = [];
  let group = [];
  let groupEnd = -1;

  const flush = () => {
    const columns = [];
    for (const event of group) {
      let col = columns.findIndex((end) => end <= timeToMinutes(event.start));
      if (col === -1) {
        columns.push(timeToMinutes(event.end));
        col = columns.length - 1;
      } else {
        columns[col] = timeToMinutes(event.end);
      }
      placed.push({ event, col, cols: 0 });
    }
    for (const item of placed.slice(-group.length)) item.cols = columns.length;
    group = [];
    groupEnd = -1;
  };

  for (const event of sorted) {
    if (group.length && timeToMinutes(event.start) >= groupEnd) flush();
    group.push(event);
    groupEnd = Math.max(groupEnd, timeToMinutes(event.end));
  }
  if (group.length) flush();
  return placed;
}

function renderTimeGrid(container, days) {
  const events = filteredEvents();
  const today = todayISO();
  const columns = `56px repeat(${days.length}, minmax(0, 1fr))`;
  const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });

  let html = `<div class="time-header" style="grid-template-columns:${columns}"><div class="corner"></div>`;
  for (const day of days) {
    const iso = toISODate(day);
    html += `<div class="time-day-head ${iso === today ? 'today' : ''}">
      <span class="dow">${weekday.format(day)}</span>
      <span class="dom">${day.getDate()}</span>
    </div>`;
  }
  html += '</div>';

  // Rangée « toute la journée »
  html += `<div class="allday-row" style="grid-template-columns:${columns}"><div class="corner allday-label">journée</div>`;
  for (const day of days) {
    const iso = toISODate(day);
    const chips = eventsOn(iso, events)
      .filter((e) => e.allDay)
      .map((event) => {
        const color = categoryById(event.categoryId)?.color || '#4f46e5';
        return `<button type="button" class="event-chip" data-event-id="${event.id}" style="--chip-color:${color}">${escapeHtml(event.title)}</button>`;
      })
      .join('');
    html += `<div class="allday-cell">${chips}</div>`;
  }
  html += '</div>';

  // Grille horaire
  html += `<div class="time-scroll"><div class="time-grid" style="grid-template-columns:${columns};height:${24 * HOUR_HEIGHT}px">`;
  html += '<div class="time-axis">';
  for (let h = 0; h < 24; h++) {
    html += `<span style="top:${h * HOUR_HEIGHT}px">${pad(h)}:00</span>`;
  }
  html += '</div>';

  const now = new Date();
  for (const day of days) {
    const iso = toISODate(day);
    const timed = eventsOn(iso, events).filter((e) => !e.allDay);
    let inner = '';
    for (let h = 0; h < 24; h++) {
      inner += `<div class="hour-line" style="top:${h * HOUR_HEIGHT}px"></div>`;
    }
    if (iso === today) {
      const top = ((now.getHours() * 60 + now.getMinutes()) / 60) * HOUR_HEIGHT;
      inner += `<div class="now-line" style="top:${top}px"></div>`;
    }
    for (const { event, col, cols } of layoutOverlaps(timed)) {
      const top = (timeToMinutes(event.start) / 60) * HOUR_HEIGHT;
      const height = Math.max(22, ((timeToMinutes(event.end) - timeToMinutes(event.start)) / 60) * HOUR_HEIGHT - 2);
      const width = 100 / cols;
      const color = categoryById(event.categoryId)?.color || '#4f46e5';
      inner += `<button type="button" class="time-event" data-event-id="${event.id}"
        style="--chip-color:${color};top:${top}px;height:${height}px;left:calc(${col * width}% + 2px);width:calc(${width}% - 4px)"
        title="${escapeHtml(event.title)}">
        <strong>${escapeHtml(event.title)}</strong>
        <span>${event.start} – ${event.end}${event.location ? ` · ${escapeHtml(event.location)}` : ''}</span>
      </button>`;
    }
    html += `<div class="time-column ${iso === today ? 'today' : ''}" data-date="${iso}">${inner}</div>`;
  }
  html += '</div></div>';
  container.innerHTML = html;

  // Clic sur un créneau vide -> nouvel événement à cette heure (arrondie à 30 min)
  container.querySelectorAll('.time-column').forEach((column) => {
    column.addEventListener('click', (e) => {
      if (e.target !== column && !e.target.classList.contains('hour-line')) return;
      const rect = column.getBoundingClientRect();
      const minutes = Math.floor(((e.clientY - rect.top) / HOUR_HEIGHT) * 2) * 30;
      openEditor({ date: column.dataset.date, start: minutesToTime(minutes) });
    });
  });
  container.querySelectorAll('[data-event-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditor({ eventId: el.dataset.eventId });
    });
  });

  // Faire défiler jusqu'à 7 h par défaut (ou l'heure actuelle aujourd'hui)
  const scroller = container.querySelector('.time-scroll');
  if (scroller) scroller.scrollTop = 7 * HOUR_HEIGHT;
}

export function renderWeek(container) {
  const monday = startOfWeek(state.cursor);
  renderTimeGrid(container, Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
}

export function renderDay(container) {
  renderTimeGrid(container, [state.cursor]);
}
