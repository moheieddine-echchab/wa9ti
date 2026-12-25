/**
 * Wa9ti — utilitaires de dates, de formatage et divers.
 * Toutes les dates d'événements sont stockées au format local "AAAA-MM-JJ"
 * et les heures au format "HH:MM", sans fuseau horaire : un calendrier
 * personnel raisonne en heure locale.
 */

export const pad = (n) => String(n).padStart(2, '0');

/** Date -> "AAAA-MM-JJ" (heure locale). */
export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "AAAA-MM-JJ" -> Date à minuit, heure locale. */
export function parseISODate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function addMonths(date, n) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

/** Lundi de la semaine contenant `date` (semaines commençant le lundi). */
export function startOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7; // lundi = 0
  return addDays(d, -offset);
}

export function isSameDay(a, b) {
  return toISODate(a) === toISODate(b);
}

/** "HH:MM" -> minutes depuis minuit. */
export function timeToMinutes(time) {
  const [h, m] = String(time || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(minutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)));
  return `${pad(Math.floor(clamped / 60))}:${pad(clamped % 60)}`;
}

const dateLong = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const monthLong = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
const dayShort = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

export const formatDateLong = (date) => dateLong.format(date);
export const formatMonth = (date) => monthLong.format(date);
export const formatDayShort = (date) => dayShort.format(date);

/** Identifiant unique simple, suffisant pour des données locales. */
export function uid() {
  return `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Déclenche le téléchargement d'un fichier généré dans le navigateur. */
export function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
