const format = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

/** « du 31 déc. 2026, 14:05 », ou la mention d'une date inconnue pour les anciens relevés. */
export const dateText = (at) => (at ? 'du ' + format.format(at) : 'de date inconnue');
