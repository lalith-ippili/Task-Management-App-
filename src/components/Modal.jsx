import { useEffect, useRef } from 'react';
import styles from './Modal.module.css';

/** The browser's own modal: it keeps focus inside and closes on Escape. */
export default function Modal({ labelledBy, onClose, children, ...rest }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...rest}
    >
      {children}
    </dialog>
  );
}
