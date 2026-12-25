import { useLayoutEffect, useState } from 'react';
import Icon from '../components/Icon';
import { useTasks } from '../context/TaskContext';
import { APP_NAME, CATEGORY_FILTERS, STORAGE_KEYS } from '../data/config';
import { load, save } from '../utils/storage';
import styles from './Sidebar.module.css';

/** Uses the saved choice, and defaults to light when no choice is saved. */
function getInitialDark() {
  const saved = load(STORAGE_KEYS.theme);
  if (saved === 'dark' || saved === 'light') return saved === 'dark';
  return false;
}

export default function Sidebar() {
  const { tasks, view, changeView } = useTasks();
  const [isDark, setIsDark] = useState(getInitialDark);

  // index.css changes every colour when data-theme is "dark".
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, [isDark]);

  const toggleTheme = () => {
    save(STORAGE_KEYS.theme, isDark ? 'light' : 'dark');
    setIsDark(!isDark);
  };

  const open = tasks.filter((task) => task.status !== 'done');
  const done = tasks.length - open.length;

  const countOpen = (category) =>
    open.filter((task) => category === 'all' || task.category === category).length;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.logo}>
          <Icon name="check" />
        </span>
        {APP_NAME}
        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          aria-label="Dark mode"
          title="Dark mode"
          onClick={toggleTheme}
        >
          <Icon name={isDark ? 'moon' : 'sun'} />
        </button>
      </div>

      <nav aria-label="Categories" className={styles.nav}>
        {CATEGORY_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            data-category={value}
            aria-current={view.category === value}
            onClick={() => changeView({ category: value })}
          >
            <span className={styles.dot} />
            {label}
            <span className={styles.count}>{countOpen(value)}</span>
          </button>
        ))}
      </nav>

      {tasks.length > 0 && (
        <label className={styles.progress}>
          {done} of {tasks.length} tasks done
          <progress value={done} max={tasks.length} />
        </label>
      )}
    </aside>
  );
}
