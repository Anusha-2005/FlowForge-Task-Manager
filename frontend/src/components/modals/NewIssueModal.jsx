import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';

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
  const [priority, setPriority] = useState('MEDIUM');
  const [sprintId, setSprintId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [effort, setEffort] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialDueDate) {
      setDueDate(initialDueDate);
    }
  }, [initialDueDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      await onCreateIssue({
        title,
        description,
        status: 'TODO',
        priority,
        assigneeId: assigneeId || null,
        sprintId: sprintId || null,
        dueDate: dueDate || null,
        estimatedEffort: effort
      });
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setSprintId('');
      setAssigneeId('');
      setDueDate('');
      setEffort(1);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Issue">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input 
            type="text" 
            className="form-control" 
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Implement user authentication"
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

        <div className="form-group">
          <label>Phase (Optional)</label>
          <select 
            className="form-control" 
            value={sprintId}
            onChange={e => setSprintId(e.target.value)}
          >
            <option value="">Backlog</option>
            {sprints.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
            ))}
          </select>
        </div>

        {users.length > 0 && (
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
        )}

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
          <label>Estimated Effort (Story Points / Hours)</label>
          <input 
            type="number" 
            min="1"
            className="form-control" 
            value={effort}
            onChange={e => setEffort(parseInt(e.target.value, 10) || 1)}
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

