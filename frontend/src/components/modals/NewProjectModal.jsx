import React, { useState } from 'react';
import Modal from '../common/Modal';

export default function NewProjectModal({ isOpen, onClose, onCreateProject }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      const generatedKey = name
        .split(' ')
        .filter(word => word.trim().length > 0)
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 5);

      const projectKey = generatedKey.length > 1 ? generatedKey : name.slice(0, 4).toUpperCase();
      const finalKey = projectKey || 'PROJ';

      await onCreateProject({
        name,
        key: finalKey,
        description
      });
      setName('');
      setDescription('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Project">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Project Name</label>
          <input 
            type="text" 
            className="form-control" 
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Mobile App Redesign"
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea 
            className="form-control" 
            rows="3"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Brief overview of the project objectives..."
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

