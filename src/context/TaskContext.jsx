import { createContext, use, useEffect, useState } from 'react';
import {
  CATEGORY_FILTERS,
  DEFAULT_VIEW,
  FILTERS,
  hasOption,
  SORT_OPTIONS,
  STORAGE_KEYS,
} from '../data/config';
import sampleTasks from '../data/sampleTasks.json';
import { load, loadText, save } from '../utils/storage';
import { createSampleTasks, createTask, repairTask } from '../utils/tasks';

const TaskContext = createContext(null);

/** Reads the saved tasks. On a first visit it returns the sample tasks. */
function loadTasks() {
  const text = loadText(STORAGE_KEYS.tasks);
  if (text === null) return { tasks: createSampleTasks(sampleTasks), isDamaged: false };

  const saved = load(STORAGE_KEYS.tasks)?.tasks;
  const tasks = Array.isArray(saved) ? saved.map(repairTask).filter(Boolean) : [];
  const isDamaged = tasks.length !== saved?.length;
  if (isDamaged) save(STORAGE_KEYS.damagedTasks, text);
  return { tasks, isDamaged };
}

/** Reads the saved filter, category and sorting. */
function loadView() {
  const saved = { ...DEFAULT_VIEW, ...load(STORAGE_KEYS.view) };
  const isValid =
    hasOption(FILTERS, saved.filter) &&
    hasOption(CATEGORY_FILTERS, saved.category) &&
    hasOption(SORT_OPTIONS, saved.sortBy);
  return isValid ? saved : DEFAULT_VIEW;
}

export function TaskProvider({ children }) {
  // ----- State -----
  const [loaded] = useState(loadTasks);
  const [tasks, setTasks] = useState(loaded.tasks);
  const [view, setView] = useState(loadView);
  const [toast, setToast] = useState(null);
  const [isSaved, setIsSaved] = useState(true);

  // ----- Save after every change -----
  useEffect(() => {
    // The result of saving is only known after the browser has tried.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsSaved(save(STORAGE_KEYS.tasks, { version: 1, tasks }));
  }, [tasks]);

  useEffect(() => {
    save(STORAGE_KEYS.view, { ...view, search: '' });
  }, [view]);

  // Follow changes made in another tab, so the tabs don't overwrite each other.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === STORAGE_KEYS.tasks && event.newValue) setTasks(loadTasks().tasks);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // ----- Actions -----
  function changeView(changes) {
    setView((current) => ({ ...current, ...changes }));
  }

  function resetView() {
    changeView({ filter: 'all', category: 'all', search: '' });
  }

  function addTask(values) {
    const task = createTask(values);
    setTasks((current) => [task, ...current]);

    // Clear any filter that would hide the task that was just added.
    const { statuses } = FILTERS.find((filter) => filter.value === view.filter);
    changeView({ search: '' });
    if (!statuses.includes(task.status)) changeView({ filter: 'all' });
    if (task.category !== view.category) changeView({ category: 'all' });
  }

  function updateTask(id, changes) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...changes } : task)));
  }

  function moveTask(task, status) {
    if (task.status === status) return;
    updateTask(task.id, { status });
    if (status === 'done') {
      setToast({
        message: `Completed “${task.title}”`,
        undo: () => updateTask(task.id, { status: task.status }),
      });
    }
  }

  function deleteTasks(removed, message) {
    const ids = removed.map((task) => task.id);
    setTasks((current) => current.filter((task) => !ids.includes(task.id)));
    setToast({ message, undo: () => setTasks((current) => [...current, ...removed]) });
  }

  function loadSamples() {
    setTasks(createSampleTasks(sampleTasks));
  }

  function closeToast() {
    setToast(null);
  }

  // ----- Everything a component can get from useTasks() -----
  const value = {
    tasks,
    view,
    toast,
    isSaved,
    isDamaged: loaded.isDamaged,
    changeView,
    resetView,
    addTask,
    updateTask,
    moveTask,
    deleteTasks,
    loadSamples,
    closeToast,
  };

  return <TaskContext value={value}>{children}</TaskContext>;
}

export const useTasks = () => use(TaskContext);
