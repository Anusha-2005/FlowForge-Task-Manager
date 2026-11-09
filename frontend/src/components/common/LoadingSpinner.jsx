import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ 
  size = 40, 
  color = '#0ea5e9', 
  message = null, 
  fullScreen = false 
}) {
  if (fullScreen) {
    return (
      <div className="login-container" style={{ minHeight: '60vh' }}>
        <Loader2 className="animate-spin" size={size} color={color} />
        {message && (
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', gap: '0.6rem' }}>
      <Loader2 className="animate-spin" size={size} color={color} />
      {message && (
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {message}
        </span>
      )}
    </div>
  );
}

