import React from 'react';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProjectCard({ project, onSelect, onDelete }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div 
      className="project-card" 
      onClick={() => onSelect(project.id)}
      role="button"
      tabIndex={0}
    >
      <div className="project-meta">
        <span className="project-key">{project.key}</span>
        <h3>{project.name}</h3>
        <p className="project-desc">{project.description || 'No description provided.'}</p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        {isAdmin && (
          <button 
            type="button"
            className="btn btn-secondary btn-danger" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            onClick={e => onDelete(project.id, e)}
            title="Delete Project (Admin only)"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

