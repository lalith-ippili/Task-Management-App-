// Every setting and option in the app. Change a list here and the forms,
// filters, labels and validation all follow. Colours are in index.css.

export const APP_NAME = 'Taskboard';

export const STORAGE_KEYS = {
  tasks: 'taskboard:tasks',
  damagedTasks: 'taskboard:tasks-backup',
  view: 'taskboard:view',
  theme: 'taskboard:theme',
};

export const TOAST_DURATION = 6000;

export const LIMITS = { title: 120, notes: 500, tags: 5, tagLength: 20 };

export const PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const CATEGORIES = [
  { value: 'work', label: 'Work' },
  { value: 'personal', label: 'Personal' },
  { value: 'home', label: 'Home' },
  { value: 'health', label: 'Health' },
  { value: 'finance', label: 'Finance' },
];

export const CATEGORY_FILTERS = [{ value: 'all', label: 'All tasks' }, ...CATEGORIES];

/** The board columns, from left to right. */
export const STATUSES = [
  { value: 'todo', label: 'To do' },
  { value: 'progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

/** Which columns each filter shows. */
export const FILTERS = [
  { value: 'all', label: 'All', statuses: ['todo', 'progress', 'done'] },
  { value: 'active', label: 'Active', statuses: ['todo', 'progress'] },
  { value: 'completed', label: 'Completed', statuses: ['done'] },
];

export const SORT_OPTIONS = [
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'newest', label: 'Newest first' },
  { value: 'title', label: 'Title A to Z' },
];

export const DEFAULT_VIEW = { filter: 'all', category: 'all', sortBy: 'dueDate', search: '' };

export const EMPTY_TASK = {
  title: '',
  status: 'todo',
  notes: '',
  dueDate: '',
  priority: 'medium',
  category: 'work',
  tags: [],
};

export const hasOption = (options, value) => options.some((option) => option.value === value);
export const getLabel = (options, value) => options.find((option) => option.value === value).label;

/** Marks a dragged task card, so columns ignore anything else dropped on them. */
export const DRAG_TYPE = 'application/x-task-id';
