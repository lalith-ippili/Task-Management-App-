import { CATEGORIES, EMPTY_TASK, hasOption, LIMITS, PRIORITIES, STATUSES } from '../data/config';
import { addDays, isValidDate, toISODate } from './date';

/** Builds a new task from the form values, with its own id. */
export function createTask(values) {
  const id = `${Date.now()}-${Math.random()}`;
  return { ...EMPTY_TASK, ...values, id, createdAt: Date.now() };
}

/** Sample dates are saved as "days from now", so the list always looks current. */
export function createSampleTasks(samples) {
  const now = new Date();
  return samples.map(({ dueInDays, createdDaysAgo, ...values }) => ({
    ...createTask(values),
    dueDate: dueInDays === null ? '' : toISODate(addDays(now, dueInDays)),
    createdAt: addDays(now, -createdDaysAgo).getTime(),
  }));
}

/** Fills gaps in a saved task. Returns null when it has no usable id or title. */
export function repairTask(saved) {
  if (typeof saved?.id !== 'string' || typeof saved.title !== 'string') return null;
  // Tasks saved before the board existed only had a completed flag.
  const oldStatus = saved.completed ? 'done' : EMPTY_TASK.status;
  return {
    id: saved.id,
    title: saved.title,
    notes: typeof saved.notes === 'string' ? saved.notes : '',
    dueDate: isValidDate(saved.dueDate) ? saved.dueDate : '',
    priority: hasOption(PRIORITIES, saved.priority) ? saved.priority : EMPTY_TASK.priority,
    category: hasOption(CATEGORIES, saved.category) ? saved.category : EMPTY_TASK.category,
    tags: Array.isArray(saved.tags) ? saved.tags.filter((tag) => typeof tag === 'string') : [],
    status: hasOption(STATUSES, saved.status) ? saved.status : oldStatus,
    createdAt: Number(saved.createdAt) || Date.now(),
  };
}

/** "Budget, #review, budget" becomes ["Budget", "review"]. */
export function parseTags(text) {
  const tags = [];
  for (const part of text.split(',')) {
    const tag = part.trim().replace('#', '');
    const isRepeated = tags.some((other) => other.toLowerCase() === tag.toLowerCase());
    if (tag && !isRepeated) tags.push(tag);
  }
  return tags;
}

/** Returns one message per invalid field. An edited task may keep a past date it already had. */
export function validateTask(task, today, originalDueDate = '') {
  const errors = {};
  if (!task.title.trim()) errors.title = 'Enter a task title.';
  if (task.title.length > LIMITS.title) errors.title = `Use ${LIMITS.title} characters or fewer.`;
  if (task.notes.length > LIMITS.notes) errors.notes = `Use ${LIMITS.notes} characters or fewer.`;
  if (task.dueDate && task.dueDate < today && task.dueDate !== originalDueDate) {
    errors.dueDate = 'Choose today or a later date.';
  }
  if (task.tags.length > LIMITS.tags) errors.tags = `Use up to ${LIMITS.tags} tags.`;
  if (task.tags.some((tag) => tag.length > LIMITS.tagLength)) {
    errors.tags = `Keep each tag to ${LIMITS.tagLength} characters.`;
  }
  return errors;
}

const priorityOrder = PRIORITIES.map((priority) => priority.value);

// Each sort option compares two tasks and says which comes first.
const sorters = {
  // Tasks without a date go last.
  dueDate: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
  priority: (a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority),
  newest: (a, b) => b.createdAt - a.createdAt,
  title: (a, b) => a.title.localeCompare(b.title),
};

export const sortTasks = (tasks, sortBy) => [...tasks].sort(sorters[sortBy]);

export const isOverdue = (task, today) =>
  task.status !== 'done' && task.dueDate !== '' && task.dueDate < today;

/** Tasks that fit the chosen category and search. */
export function filterTasks(tasks, { category, search }) {
  const words = search.trim().toLowerCase();
  return tasks.filter((task) => {
    const text = `${task.title} ${task.notes} ${task.tags.join(' ')}`.toLowerCase();
    const isInCategory = category === 'all' || task.category === category;
    return isInCategory && text.includes(words);
  });
}
