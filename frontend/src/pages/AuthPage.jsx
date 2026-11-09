import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ErrorMessage from '../components/common/ErrorMessage';

export default function AuthPage({ onLoginSuccess }) {
  const { login, register, loading } = useAuth();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setFormError('Please enter both email and password.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (authMode === 'register') {
      if (!name.trim()) {
        setFormError('Full name is required for registration.');
        return;
      }
      if (password.length < 6) {
        setFormError('Password must be at least 6 characters long.');
        return;
      }
    }

    try {
      if (authMode === 'login') {
        await login(trimmedEmail, password);
        showToast('Logged in successfully', 'success');
      } else {
        await register(name.trim(), trimmedEmail, password);
        showToast('Account created successfully', 'success');
      }
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      setFormError(err.message || 'Authentication failed');
      showToast(err.message, 'danger');
    }
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>FlowForge</h2>
        <p>Manage tasks, boards, and team productivity in real-time.</p>

        <ErrorMessage 
          message={formError} 
          onDismiss={() => setFormError(null)} 
        />

        {authMode === 'register' && (
          <div className="form-group">
            <input 
              type="text" 
              placeholder="Full Name" 
              className="form-control"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>
        )}

        <div className="form-group">
          <input 
            type="email" 
            placeholder="Email address" 
            className="form-control"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <input 
            type="password" 
            placeholder="Password" 
            className="form-control"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%' }}
          disabled={loading}
        >
          {loading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
        </button>

        <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          {authMode === 'login' ? (
            <>
              Don't have an account?{' '}
              <span 
                style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setAuthMode('register');
                  setFormError(null);
                }}
              >
                Sign Up
              </span>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <span 
                style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setAuthMode('login');
                  setFormError(null);
                }}
              >
                Log In
              </span>
            </>
          )}
        </p>
      </form>
    </div>
  );
}

