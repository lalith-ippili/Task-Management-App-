import Icon from './Icon';
import Modal from './Modal';
import styles from './ConfirmDialog.module.css';

export default function ConfirmDialog({ title, message, confirmLabel, danger = false, onConfirm, onCancel }) {
  return (
    <Modal
      role="alertdialog"
      labelledBy="confirm-title"
      aria-describedby="confirm-text"
      onClose={onCancel}
    >
      <div className={styles.content}>
        <span className={styles.icon} data-danger={danger}>
          <Icon name={danger ? 'trash' : 'check'} size={40} />
        </span>
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-text">{message}</p>
        <div className={styles.actions}>
          <button type="button" className="button" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`button ${danger ? '' : 'button-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
