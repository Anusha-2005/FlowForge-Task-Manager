import React from 'react';
import { ArrowLeft, Sun, Moon, LogOut } from 'lucide-react';
import NotificationsDropdown from './NotificationsDropdown';

export default function Header({
  activeView,
  onNavigate,
  user,
  onLogout,
  theme,
  onToggleTheme,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead
}) {
  return (
    <header className="app-header">
      <div 
        className="logo-section" 
        onClick={() => onNavigate('dashboard')}
        role="button"
        tabIndex={0}
      >
        <h1>FLOWFORGE</h1>
      </div>

      <div className="nav-controls">
        {activeView === 'board' && (
          <button 
            type="button"
            className="btn btn-secondary back-to-projects-btn" 
            onClick={() => onNavigate('dashboard')}
          >
            <ArrowLeft size={16} /> <span className="btn-label-desktop">Back to Projects</span><span className="btn-label-mobile">Back</span>
          </button>
        )}

        <NotificationsDropdown 
          notifications={notifications}
          onMarkAsRead={onMarkAsRead}
          onMarkAllAsRead={onMarkAllAsRead}
        />

        <div 
          className="user-profile" 
          onClick={() => onNavigate('profile')}
          role="button"
          tabIndex={0}
          title="Edit Profile"
        >
          <img 
            src={user?.imageUrl || 'https://avatar.iran.liara.run/public/girl'} 
            alt={user?.name || 'User'} 
            className="user-avatar" 
          />
          <span className="user-name">{user?.name || 'User'}</span>
          {user?.role && (
            <span 
              className={`user-role-badge badge ${user.role === 'ADMIN' ? 'badge-primary' : 'badge-secondary'}`}
              style={{
                fontSize: '0.65rem',
                padding: '2px 6px',
                borderRadius: '4px',
                marginLeft: '6px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              {user.role}
            </span>
          )}
        </div>

        <button 
          type="button"
          className="btn btn-secondary" 
          style={{ padding: '0.6rem' }} 
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button 
          type="button"
          className="btn btn-secondary btn-danger" 
          style={{ padding: '0.6rem' }} 
          onClick={onLogout}
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

