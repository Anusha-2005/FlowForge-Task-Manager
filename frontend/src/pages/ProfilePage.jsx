import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PRESETS = [
  { id: 'girl', label: 'GIRL', url: 'https://avatar.iran.liara.run/public/girl' },
  { id: 'boy', label: 'BOY', url: 'https://avatar.iran.liara.run/public/boy' },
  { id: 'avatar1', label: 'AVATAR1', url: 'https://avatar.iran.liara.run/public/45' },
  { id: 'avatar2', label: 'AVATAR2', url: 'https://avatar.iran.liara.run/public/72' }
];

export default function ProfilePage({ onNavigateBack }) {
  const { user, updateProfile, loading } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAvatar(user.imageUrl || 'https://avatar.iran.liara.run/public/girl');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be blank', 'warning');
      return;
    }

    if (password && password.length < 6) {
      showToast('New password must be at least 6 characters long', 'warning');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        imageUrl: avatar,
        password: password || undefined
      });
      showToast('Profile updated successfully', 'success');
      onNavigateBack();
    } catch (err) {
      showToast('Failed to update profile: ' + err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '2rem', background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-premium)' }}>
      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '700', background: 'linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        My Profile
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <img 
            src={avatar || 'https://avatar.iran.liara.run/public/girl'} 
            alt="Profile Avatar" 
            style={{ width: '80px', height: '80px', borderRadius: '50%', border: '3px solid var(--primary)', objectFit: 'cover' }} 
          />
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {PRESETS.map((p) => (
              <button 
                key={p.id}
                type="button" 
                className="btn btn-secondary" 
                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', border: avatar === p.url ? '1px solid var(--primary)' : '1px solid transparent' }}
                onClick={() => setAvatar(p.url)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Email Address (Cannot be changed)</label>
          <input 
            type="email" 
            className="form-control" 
            value={user?.email || ''} 
            disabled 
            style={{ opacity: 0.6, cursor: 'not-allowed' }}
          />
        </div>

        <div className="form-group">
          <label>Role</label>
          <input 
            type="text" 
            className="form-control" 
            value={user?.role || 'MEMBER'} 
            disabled 
            style={{ opacity: 0.6, cursor: 'not-allowed', textTransform: 'uppercase', fontWeight: 600 }}
          />
        </div>

        <div className="form-group">
          <label>Full Name</label>
          <input 
            type="text" 
            className="form-control" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            required 
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label>Profile Image URL</label>
          <input 
            type="text" 
            className="form-control" 
            value={avatar} 
            onChange={e => setAvatar(e.target.value)} 
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label>New Password (Leave blank to keep unchanged)</label>
          <input 
            type="password" 
            className="form-control" 
            placeholder="••••••••" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            disabled={saving}
          />
        </div>

        <div className="form-actions" style={{ marginTop: '2rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onNavigateBack} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || loading}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

