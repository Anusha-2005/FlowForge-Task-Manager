import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import ErrorMessage from '../common/ErrorMessage';

export default function NewIssueModal({ 
  isOpen, 
  onClose, 
  onCreateIssue, 
  sprints = [], 
  users = [],
  initialDueDate = ''
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('TODO');
  const [priority, setPriority] = useState('MEDIUM');
  const [sprintId, setSprintId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [effort, setEffort] = useState(1);
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialDueDate) {
      setDueDate(initialDueDate);
    }
  }, [initialDueDate]);

  useEffect(() => {
    if (!isOpen) {
      setValidationError('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle || trimmedTitle.length < 2) {
      setValidationError('Task title must be at least 2 characters.');
      return;
    }

    if (effort < 1) {
      setValidationError('Estimated effort must be at least 1 story point.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateIssue({
        title: trimmedTitle,
        description: description.trim() || null,
        status,
        priority,
        assigneeId: assigneeId || null,
        sprintId: sprintId || null,
        dueDate: dueDate || null,
        estimatedEffort: effort
      });
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setSprintId('');
      setAssigneeId('');
      setDueDate('');
      setEffort(1);
      setValidationError('');
      onClose();
    } catch (err) {
      setValidationError(err.message || 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Task">
      <form onSubmit={handleSubmit}>
        <ErrorMessage 
          message={validationError} 
          onDismiss={() => setValidationError('')} 
        />

        <div className="form-group">
          <label>Task Title <span style={{ color: 'var(--danger)' }}>*</span></label>
          <input 
            type="text" 
            className="form-control" 
            value={title}
            onChange={e => {
              setTitle(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="e.g. Design user profile settings screen"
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
            placeholder="Detailed description of the task..."
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Initial Status</label>
            <select 
              className="form-control" 
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="DONE">Completed</option>
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select 
              className="form-control" 
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Phase (Optional)</label>
            <select 
              className="form-control" 
              value={sprintId}
              onChange={e => setSprintId(e.target.value)}
            >
              <option value="">Backlog (No Phase)</option>
              {sprints.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Assignee (Optional)</label>
            <select 
              className="form-control" 
              value={assigneeId}
              onChange={e => setAssigneeId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Due Date / Deadline</label>
            <input 
              type="date" 
              className="form-control" 
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Estimated Effort (pts)</label>
            <input 
              type="number" 
              min="1"
              className="form-control" 
              value={effort}
              onChange={e => setEffort(parseInt(e.target.value, 10) || 1)}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
