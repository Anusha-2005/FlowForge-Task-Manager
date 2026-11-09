import React, { useState } from 'react';
import Modal from '../common/Modal';

export default function NewSprintModal({ isOpen, onClose, onCreateSprint }) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !startDate || !endDate) return;

    setSubmitting(true);
    try {
      await onCreateSprint({
        name,
        startDate,
        endDate
      });
      setName('');
      setStartDate('');
      setEndDate('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Phase">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Phase Name</label>
          <input 
            type="text" 
            className="form-control" 
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Sprint 1, Phase 2, Q1 Release"
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label>Start Date</label>
          <input 
            type="date" 
            className="form-control" 
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>End Date</label>
          <input 
            type="date" 
            className="form-control" 
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            required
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

