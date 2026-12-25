import { useState } from 'react';
import { CATEGORIES, LIMITS, PRIORITIES, STATUSES } from '../data/config';
import { useTasks } from '../context/TaskContext';
import { getToday } from '../utils/date';
import { parseTags, validateTask } from '../utils/tasks';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import styles from './TaskForm.module.css';

function Field({ name, label, error, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={`task-${name}`}>{label}</label>
      {children}
      {error && (
        <p id={`task-${name}-error`} role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({ label, name, options, value, onChange }) {
  return (
    <fieldset className={styles.choices}>
      <legend>{label}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={onChange}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

/** One form for both adding and editing. A task without an id is a new one. */
export default function TaskForm({ task, onClose }) {
  const { addTask, updateTask } = useTasks();
  const [values, setValues] = useState({ ...task, tags: task.tags.join(', ') });
  const [errors, setErrors] = useState({});
  const [pendingChanges, setPendingChanges] = useState(null);
  const isNew = !task.id;
  const today = getToday();

  const handleChange = ({ target }) => {
    setValues({ ...values, [target.name]: target.value });
    setErrors({ ...errors, [target.name]: undefined });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { title, notes, dueDate, status, priority, category } = values;
    const changes = {
      title: title.trim(),
      notes: notes.trim(),
      dueDate,
      status,
      priority,
      category,
      tags: parseTags(values.tags),
    };
    const found = validateTask(changes, today, task.dueDate);
    setErrors(found);

    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      event.currentTarget.elements[firstInvalid].focus();
      return;
    }
    setPendingChanges(changes);
  };

  const confirmSubmit = () => {
    if (isNew) addTask(pendingChanges);
    else updateTask(task.id, pendingChanges);
    setPendingChanges(null);
    onClose();
  };

  const inputProps = (name) => ({
    id: `task-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `task-${name}-error` : undefined,
  });

  return (
    <>
      <Modal labelledBy="dialog-title" onClose={onClose}>
        <form className={styles.form} noValidate onSubmit={handleSubmit}>
          <div className={styles.heading}>
            <h2 id="dialog-title">{isNew ? 'New task' : 'Edit task'}</h2>
            <button type="button" className="button button-text" aria-label="Close" onClick={onClose}>
              <Icon name="close" />
            </button>
          </div>

          <Field name="title" label="Title" error={errors.title}>
            <input autoComplete="off" {...inputProps('title')} />
          </Field>
          <Field name="notes" label="Notes" error={errors.notes}>
            <textarea rows={3} {...inputProps('notes')} />
          </Field>
          <Choices label="Status" name="status" options={STATUSES} value={values.status} onChange={handleChange} />
          <Choices label="Category" name="category" options={CATEGORIES} value={values.category} onChange={handleChange} />
          <Choices label="Priority" name="priority" options={PRIORITIES} value={values.priority} onChange={handleChange} />
          <div className={styles.row}>
            <Field name="dueDate" label="Due date" error={errors.dueDate}>
              <input type="date" min={today} {...inputProps('dueDate')} />
            </Field>
            <Field name="tags" label="Tags" error={errors.tags}>
              <input autoComplete="off" placeholder={`Up to ${LIMITS.tags}, with commas`} {...inputProps('tags')} />
            </Field>
          </div>

          <div className={styles.actions}>
            <button type="button" className="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button-primary">
              {isNew ? 'Add task' : 'Save changes'}
            </button>
          </div>
        </form>
      </Modal>
      {pendingChanges && (
        <ConfirmDialog
          title={isNew ? 'Create this task?' : 'Save these changes?'}
          message={`“${pendingChanges.title}” will be ${isNew ? 'added' : 'updated'}.`}
          confirmLabel={isNew ? 'Create task' : 'Save changes'}
          onConfirm={confirmSubmit}
          onCancel={() => setPendingChanges(null)}
        />
      )}
    </>
  );
}
