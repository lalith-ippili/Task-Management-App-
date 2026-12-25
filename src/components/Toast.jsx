import { useEffect } from 'react';
import { TOAST_DURATION } from '../data/config';
import { useTasks } from '../context/TaskContext';
import styles from './Toast.module.css';

/** A short message after completing or deleting a task, with a way to undo it. */
export default function Toast() {
  const { toast, closeToast } = useTasks();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(closeToast, TOAST_DURATION);
    return () => clearTimeout(timer);
    // closeToast changes on every render; only a new toast should restart the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  return (
    <div role="status" className={styles.region}>
      {toast && (
        <div className={styles.toast}>
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => {
              toast.undo();
              closeToast();
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
