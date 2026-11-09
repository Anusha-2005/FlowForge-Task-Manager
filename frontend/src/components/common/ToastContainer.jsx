import React from 'react';
import { useToast } from '../../context/ToastContext';

export default function ToastContainer() {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast-item ${t.type}`}>
          {t.type === 'success' ? '✔️' : t.type === 'danger' ? '❌' : 'ℹ️'} {t.message}
        </div>
      ))}
    </div>
  );
}

