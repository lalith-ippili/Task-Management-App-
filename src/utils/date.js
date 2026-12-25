// Due dates are local calendar days saved as "YYYY-MM-DD". new Date("YYYY-MM-DD")
// reads them as UTC and can show the wrong day, so always use these helpers.

export function toISODate(date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const getToday = () => toISODate(new Date());

export function parseDate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** False for text that isn't a date and for days that don't exist, such as 2026-02-31. */
export const isValidDate = (text) => typeof text === 'string' && toISODate(parseDate(text)) === text;

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export const formatDate = (text, options) => parseDate(text).toLocaleDateString(undefined, options);

/** "Overdue by 2 days", "Today", "Tomorrow", or a short date. */
export function describeDueDate(dueDate, today) {
  const days = Math.round((parseDate(dueDate) - parseDate(today)) / (24 * 60 * 60 * 1000));
  if (days === -1) return 'Overdue by 1 day';
  if (days < 0) return `Overdue by ${-days} days`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  const isThisYear = dueDate.slice(0, 4) === today.slice(0, 4);
  const year = isThisYear ? {} : { year: 'numeric' };
  return formatDate(dueDate, { weekday: 'short', day: 'numeric', month: 'short', ...year });
}
