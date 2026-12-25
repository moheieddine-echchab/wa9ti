/**
 * Wa9ti — rappels pendant que l'application est ouverte.
 *
 * Vérification toutes les 30 secondes. Chaque rappel déclenche une
 * notification dans l'interface (toast) et, si l'utilisateur l'a autorisée,
 * une notification système via l'API Notification du navigateur.
 * Un même rappel n'est jamais affiché deux fois dans la même session.
 */
import { state } from './store.js';
import { parseISODate, timeToMinutes } from './utils.js';

const fired = new Set();
let timer = null;
let notify = () => {};

function eventStart(event) {
  const date = parseISODate(event.date);
  const minutes = event.allDay ? 9 * 60 : timeToMinutes(event.start);
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
}

function checkReminders() {
  const now = Date.now();
  for (const event of state.events) {
    if (event.reminderMinutes == null) continue;
    const start = eventStart(event).getTime();
    const trigger = start - event.reminderMinutes * 60_000;
    const key = `${event.id}|${event.date}|${event.reminderMinutes}`;
    // Fenêtre de déclenchement : entre l'instant du rappel et le début (+ 1 min de grâce)
    if (now >= trigger && now <= start + 60_000 && !fired.has(key)) {
      fired.add(key);
      const when =
        event.reminderMinutes === 0
          ? 'commence maintenant'
          : `commence dans ${event.reminderMinutes} minute(s)`;
      const body = `${event.title} ${when}${event.allDay ? '' : ` (${event.start})`}.`;
      notify('⏰ Rappel Wa9ti', body);
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('Rappel Wa9ti', { body });
        } catch {
          // Certains navigateurs mobiles exigent un service worker : le toast suffit.
        }
      }
    }
  }
}

/** Démarre la boucle de rappels. `toastFn(titre, message)` affiche dans l'UI. */
export function startReminders(toastFn) {
  notify = toastFn;
  if (timer) return;
  checkReminders();
  timer = setInterval(checkReminders, 30_000);
}

/**
 * Demande l'autorisation des notifications système.
 * Retourne un message à afficher à l'utilisateur.
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    return 'Ce navigateur ne prend pas en charge les notifications système ; les rappels s’afficheront dans la page.';
  }
  if (Notification.permission === 'granted') {
    return 'Rappels activés : vous serez prévenu ici et par notification système, tant que Wa9ti reste ouvert.';
  }
  if (Notification.permission === 'denied') {
    return 'Notifications système bloquées dans le navigateur ; les rappels s’afficheront dans la page.';
  }
  const result = await Notification.requestPermission();
  return result === 'granted'
    ? 'Rappels activés : vous serez prévenu ici et par notification système, tant que Wa9ti reste ouvert.'
    : 'Rappels actifs dans la page uniquement, tant que Wa9ti reste ouvert.';
}
