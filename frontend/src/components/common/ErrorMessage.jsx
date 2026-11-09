import React from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

export default function ErrorMessage({ 
  message, 
  onRetry = null, 
  onDismiss = null, 
  style = {} 
}) {
  if (!message) return null;

  return (
    <div 
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.8rem',
        background: 'rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        borderRadius: 'var(--radius-sm)',
        padding: '0.8rem 1rem',
        margin: '1rem 0',
        color: '#fca5a5',
        fontSize: '0.9rem',
        ...style
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
        <AlertCircle size={18} style={{ color: '#ef4444', flexShrink: 0 }} />
        <span style={{ lineHeight: 1.4 }}>{message}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {onRetry && (
          <button 
            type="button" 
            className="btn btn-secondary" 
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            onClick={onRetry}
          >
            <RefreshCw size={12} /> Retry
          </button>
        )}
        {onDismiss && (
          <button 
            type="button" 
            style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}
            onClick={onDismiss}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

