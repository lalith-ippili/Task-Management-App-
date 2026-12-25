import Icon from '../components/Icon';
import { useTasks } from '../context/TaskContext';
import { CATEGORY_FILTERS, FILTERS, getLabel, SORT_OPTIONS } from '../data/config';
import { formatDate, getToday } from '../utils/date';
import { filterTasks, isOverdue } from '../utils/tasks';
import styles from './Navbar.module.css';

export default function Navbar({ onNewTask }) {
  const { tasks, view, changeView } = useTasks();
  const today = getToday();
  const matching = filterTasks(tasks, view);
  const openTasks = matching.filter((task) => task.status !== 'done');
  const dueToday = openTasks.filter((task) => task.dueDate === today).length;
  const overdue = openTasks.filter((task) => isOverdue(task, today)).length;

  return (
    <header className={styles.header}>
      <div className={styles.navbar}>
        <div>
          <h1>{getLabel(CATEGORY_FILTERS, view.category)}</h1>
          <p className={styles.today}>
            {formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}
            {dueToday > 0 && <span className={styles.dueToday}>{dueToday} due today</span>}
            {overdue > 0 && <span className={styles.overdue}>{overdue} overdue</span>}
          </p>
        </div>
        <button type="button" className="button button-primary" onClick={onNewTask}>
          <Icon name="plus" /> New task
        </button>
      </div>

      <div className={styles.filters}>
        <div role="group" aria-label="Filter tasks" className={styles.tabs}>
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={view.filter === filter.value}
              onClick={() => changeView({ filter: filter.value })}
            >
              {filter.label}{' '}
              <span>{matching.filter((task) => filter.statuses.includes(task.status)).length}</span>
            </button>
          ))}
        </div>

        <div className={styles.search}>
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks"
            value={view.search}
            onChange={(event) => changeView({ search: event.target.value })}
          />
        </div>

        <select
          aria-label="Sort by"
          value={view.sortBy}
          onChange={(event) => changeView({ sortBy: event.target.value })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              Sort: {option.label}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}
