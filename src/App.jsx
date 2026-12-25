import { useState } from 'react';
import styles from './App.module.css';
import Toast from './components/Toast';
import { useTasks } from './context/TaskContext';
import { EMPTY_TASK } from './data/config';
import Navbar from './pages/Navbar';
import Sidebar from './pages/Sidebar';
import TaskForm from './pages/TaskForm';
import TaskList from './pages/TaskList';

export default function App() {
  const { view } = useTasks();
  // The task open in the form. null means the form is closed.
  const [openTask, setOpenTask] = useState(null);

  // A new task starts in the category being viewed.
  const category = view.category === 'all' ? EMPTY_TASK.category : view.category;
  const newTask = { ...EMPTY_TASK, category };

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <Navbar onNewTask={() => setOpenTask(newTask)} />
        <TaskList onEdit={setOpenTask} />
      </main>
      {openTask && <TaskForm task={openTask} onClose={() => setOpenTask(null)} />}
      <Toast />
    </div>
  );
}
