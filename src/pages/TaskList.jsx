import { useState } from 'react';
import Icon from '../components/Icon';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES, DRAG_TYPE, FILTERS, getLabel, PRIORITIES, STATUSES } from '../data/config';
import { describeDueDate, formatDate, getToday } from '../utils/date';
import { filterTasks, isOverdue, sortTasks } from '../utils/tasks';
import styles from './TaskList.module.css';

function TaskCard({ task, onEdit, onView, onRequestStatusChange, onRequestDelete }) {
  const { title, notes, dueDate, priority, category, tags, status } = task;
  const today = getToday();
  const isDone = status === 'done';

  const handleCardClick = (event) => {
    if (event.target.closest('button, input, label, select')) return;
    onView(task);
  };

  return (
    <li
      className={styles.card}
      draggable
      onDragStart={(event) => event.dataTransfer.setData(DRAG_TYPE, task.id)}
      onClick={handleCardClick}
    >
      <div className={styles.top}>
        {/* The colours for each value are set in index.css. */}
        <span className={styles.category} data-category={category}>
          {getLabel(CATEGORIES, category)}
        </span>
        <span className={styles.priority} data-priority={priority}>
          {getLabel(PRIORITIES, priority)}
        </span>
        <button type="button" aria-label={`Edit ${title}`} title="Edit" onClick={() => onEdit(task)}>
          <Icon name="edit" size={18} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${title}`}
          title="Delete"
          onClick={() => onRequestDelete([task], `Delete “${title}”?`, `Deleted “${title}”`)}
        >
          <Icon name="trash" size={18} />
        </button>
      </div>

      <div className={styles.body}>
        <label className={styles.check}>
          <input
            type="checkbox"
            aria-label={`Completed: ${title}`}
            checked={isDone}
            onChange={() => onRequestStatusChange(task, isDone ? 'todo' : 'done')}
          />
          <Icon name="check" size={14} />
        </label>
        <div>
          <h3 data-done={isDone}>{title}</h3>
          {notes && <p className={styles.notes}>{notes}</p>}
          {tags.length > 0 && <p className={styles.tags}>{tags.map((tag) => `#${tag}`).join('  ')}</p>}
        </div>
      </div>

      <div className={styles.footer}>
        {dueDate && (
          <time dateTime={dueDate} data-overdue={isOverdue(task, today)}>
            <Icon name="calendar" size={16} />
            {isDone ? formatDate(dueDate, { day: 'numeric', month: 'short' }) : describeDueDate(dueDate, today)}
          </time>
        )}
        {/* Dragging doesn't work on touch or by keyboard, so every card can also be moved here. */}
        <select
          aria-label={`Status of ${title}`}
          value={status}
          onChange={(event) => onRequestStatusChange(task, event.target.value)}
        >
          {STATUSES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </li>
  );
}

function Column({ status, tasks, allTasks, onEdit, onView, onRequestStatusChange, onRequestDelete }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const isDone = status.value === 'done';

  const handleDragOver = (event) => {
    // Only accept task cards, not files or text from elsewhere.
    if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const id = event.dataTransfer.getData(DRAG_TYPE);
    const dragged = allTasks.find((task) => task.id === id);
    if (dragged) onRequestStatusChange(dragged, status.value);
  };

  return (
    <section
      aria-labelledby={status.value}
      className={styles.column}
      data-status={status.value}
      data-drag-over={isDragOver}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <div className={styles.heading}>
        <h2 id={status.value}>{status.label}</h2>
        <span>{tasks.length}</span>
        {isDone && tasks.length > 0 && (
          <button
            type="button"
            className="button button-text"
            onClick={() =>
              onRequestDelete(
                tasks,
                `Delete all ${tasks.length} completed tasks?`,
                `Cleared ${tasks.length} completed`,
              )
            }
          >
            Clear completed
          </button>
        )}
      </div>

      {tasks.length > 0 ? (
        <ul className={styles.cards}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onView={onView}
              onRequestStatusChange={onRequestStatusChange}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </ul>
      ) : (
        <p className={styles.columnEmpty}>Nothing here</p>
      )}
    </section>
  );
}

export default function TaskList({ onEdit }) {
  const { tasks, view, isSaved, isDamaged, moveTask, deleteTasks, resetView, loadSamples } = useTasks();
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [taskToView, setTaskToView] = useState(null);
  const today = getToday();

  const requestStatusChange = (task, status) => {
    if (task.status === status) return;
    const statusLabel = getLabel(STATUSES, status);
    const isCompleting = status === 'done';
    setPendingConfirmation({
      title: isCompleting ? 'Mark as completed?' : 'Change task status?',
      message: `“${task.title}” will move to ${statusLabel}.`,
      confirmLabel: isCompleting ? 'Yes, complete it' : 'Change status',
      onConfirm: () => moveTask(task, status),
    });
  };

  const requestDelete = (removed, message, toastMessage) => {
    setPendingConfirmation({
      title: removed.length === 1 ? 'Delete this task?' : 'Delete these tasks?',
      message,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: () => deleteTasks(removed, toastMessage),
    });
  };

  // 1. Find which columns to show.  2. Filter the tasks.  3. Sort them.
  const { statuses } = FILTERS.find((filter) => filter.value === view.filter);
  const columns = STATUSES.filter((status) => statuses.includes(status.value));
  const visible = filterTasks(tasks, view).filter((task) => statuses.includes(task.status));
  const sorted = sortTasks(visible, view.sortBy);
  const board = columns
    .map((status) => ({
      status,
      tasks: sorted.filter((task) => task.status === status.value),
    }))
    .filter((column) => tasks.length === 0 || column.tasks.length > 0);

  return (
    <div className={styles.home}>
      {!isSaved && (
        <p role="alert" className={styles.notice}>
          Your browser is not letting this app save. Changes will be lost when you close this page.
        </p>
      )}
      {isDamaged && (
        <p role="alert" className={styles.notice}>
          Some saved tasks were damaged and could not be loaded. A copy is kept in this browser.
        </p>
      )}

      {tasks.length === 0 && (
        <div className={styles.empty}>
          <h2>No tasks yet</h2>
          <p>Click + New task above to add your first task, or load the samples to look around.</p>
          <button type="button" className="button" onClick={loadSamples}>
            Load sample tasks
          </button>
        </div>
      )}
      {tasks.length > 0 && visible.length === 0 && (
        <div className={styles.empty}>
          <h2>No tasks match</h2>
          <p>Nothing fits this category, filter and search.</p>
          <button type="button" className="button" onClick={resetView}>
            Show all tasks
          </button>
        </div>
      )}

      <div className={styles.board}>
        {board.map((column) => (
          <Column
            key={column.status.value}
            status={column.status}
            tasks={column.tasks}
            allTasks={tasks}
            onEdit={onEdit}
            onView={setTaskToView}
            onRequestStatusChange={requestStatusChange}
            onRequestDelete={requestDelete}
          />
        ))}
      </div>

      {taskToView && (
        <Modal labelledBy="view-task-title" onClose={() => setTaskToView(null)}>
          <div className={styles.viewModal}>
            <div className={styles.viewTop}>
              <span className={styles.category} data-category={taskToView.category}>
                {getLabel(CATEGORIES, taskToView.category)}
              </span>
              <span className={styles.priority} data-priority={taskToView.priority}>
                {getLabel(PRIORITIES, taskToView.priority)}
              </span>
              <span className={styles.viewStatus} data-status={taskToView.status}>
                {getLabel(STATUSES, taskToView.status)}
              </span>
              <button
                type="button"
                className="button button-text"
                aria-label="Close"
                onClick={() => setTaskToView(null)}
              >
                <Icon name="close" />
              </button>
            </div>

            <h2 id="view-task-title" className={styles.viewTitle} data-done={taskToView.status === 'done'}>
              {taskToView.title}
            </h2>

            {taskToView.notes ? (
              <div className={styles.viewNotes}>{taskToView.notes}</div>
            ) : (
              <p className={styles.viewEmptyNotes}>No description added.</p>
            )}

            {taskToView.tags.length > 0 && (
              <p className={styles.tags}>{taskToView.tags.map((tag) => `#${tag}`).join('  ')}</p>
            )}

            <div className={styles.viewFooter}>
              {taskToView.dueDate && (
                <time dateTime={taskToView.dueDate} data-overdue={isOverdue(taskToView, today)}>
                  <Icon name="calendar" size={16} />
                  {taskToView.status === 'done'
                    ? formatDate(taskToView.dueDate, { day: 'numeric', month: 'short' })
                    : describeDueDate(taskToView.dueDate, today)}
                </time>
              )}
              <div className={styles.viewActions}>
                <button type="button" className="button" onClick={() => setTaskToView(null)}>
                  Close
                </button>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => {
                    onEdit(taskToView);
                    setTaskToView(null);
                  }}
                >
                  <Icon name="edit" size={16} /> Edit
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {pendingConfirmation && (
        <ConfirmDialog
          title={pendingConfirmation.title}
          message={pendingConfirmation.message}
          confirmLabel={pendingConfirmation.confirmLabel}
          danger={pendingConfirmation.danger}
          onConfirm={() => {
            pendingConfirmation.onConfirm();
            setPendingConfirmation(null);
          }}
          onCancel={() => setPendingConfirmation(null)}
        />
      )}
    </div>
  );
}
