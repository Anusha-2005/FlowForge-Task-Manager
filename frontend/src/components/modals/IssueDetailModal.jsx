import React, { useState, useEffect } from 'react';
import { Trash2, MessageSquare, Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import { issueService } from '../../services/issueService';
import { useToast } from '../../context/ToastContext';

export default function IssueDetailModal({
  isOpen,
  onClose,
  issue,
  sprints = [],
  users = [],
  onUpdateIssue,
  onUpdateStatus,
  onDeleteIssue
}) {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [sprintId, setSprintId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [effort, setEffort] = useState(1);

  // Comments state
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (issue) {
      setTitle(issue.title || '');
      setDescription(issue.description || '');
      setPriority(issue.priority || 'MEDIUM');
      setSprintId(issue.sprintId || '');
      setAssigneeId(issue.assigneeId || '');
      setDueDate(issue.dueDate ? issue.dueDate.substring(0, 10) : '');
      setEffort(issue.estimatedEffort || 1);
      setIsEditing(false);
      loadComments(issue.id);
    }
  }, [issue]);

  const loadComments = async (id) => {
    setLoadingComments(true);
    try {
      const data = await issueService.getComments(id);
      setComments(data || []);
    } catch (err) {
      console.error('Failed to load discussions:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !issue) return;

    setSubmittingComment(true);
    try {
      const newComment = await issueService.addComment(issue.id, commentText.trim());
      setComments(prev => [...prev, newComment]);
      setCommentText('');
    } catch (err) {
      showToast('Failed to post discussion: ' + err.message, 'danger');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      await onUpdateIssue(issue.id, {
        title,
        description,
        priority,
        assigneeId: assigneeId || null,
        sprintId: sprintId || null,
        dueDate: dueDate || null,
        estimatedEffort: effort
      });
      setIsEditing(false);
      showToast('Task details saved', 'success');
    } catch (err) {
      showToast('Failed to save details: ' + err.message, 'danger');
    }
  };

  if (!isOpen || !issue) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      subtitle={isEditing ? `Editing ${issue.id}` : issue.id}
      title={isEditing ? null : issue.title}
      maxWidth="680px"
    >
      {isEditing ? (
        <form onSubmit={handleSaveDetails}>
          <div className="form-group" style={{ marginTop: '0.5rem' }}>
            <label>Title</label>
            <input 
              type="text" 
              className="form-control" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              required 
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', margin: '1.5rem 0' }}>
            <div>
              <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.4rem', fontSize: '0.85rem' }}>
                Description
              </h5>
              <textarea 
                className="form-control" 
                rows="8" 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Priority
                </h5>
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

              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Phase
                </h5>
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

              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Due Date
                </h5>
                <input 
                  type="date" 
                  className="form-control" 
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)}
                />
              </div>

              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Estimated Effort
                </h5>
                <input 
                  type="number" 
                  min="1"
                  className="form-control" 
                  value={effort} 
                  onChange={e => setEffort(parseInt(e.target.value, 10) || 1)}
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', margin: '1rem 0 1.5rem 0' }}>
            <div>
              <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.4rem', fontSize: '0.85rem' }}>
                Description
              </h5>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.4', background: 'rgba(0,0,0,0.1)', padding: '0.8rem', borderRadius: '4px', whiteSpace: 'pre-wrap', marginBottom: '1.5rem', minHeight: '60px' }}>
                {issue.description || 'No description provided.'}
              </p>

              <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.6rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MessageSquare size={14} /> Discussions ({comments.length})
              </h5>

              {/* Discussions list */}
              <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem', paddingRight: '0.4rem' }}>
                {loadingComments ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem' }}>
                    <Loader2 className="animate-spin" size={20} color="var(--primary)" />
                  </div>
                ) : comments.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '0.5rem 0' }}>
                    No comments yet. Start the conversation!
                  </p>
                ) : (
                  comments.map(c => (
                    <div key={c.id} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', background: 'rgba(255, 255, 255, 0.02)', padding: '0.6rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.03)' }}>
                      <img src={c.userImageUrl || 'https://avatar.iran.liara.run/public/girl'} alt={c.userName} className="user-avatar" style={{ width: 24, height: 24, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-primary)' }}>{c.userName}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4', wordBreak: 'break-word', margin: 0 }}>{c.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment */}
              <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  placeholder="Write a comment..." 
                  className="form-control" 
                  style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  disabled={submittingComment}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} disabled={submittingComment}>
                  Send
                </button>
              </form>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Status
                </h5>
                <select 
                  className="form-control" 
                  value={issue.status}
                  onChange={e => onUpdateStatus(issue.id, e.target.value)}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="DONE">Done</option>
                </select>
              </div>

              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Priority
                </h5>
                <span className={`priority-tag ${issue.priority.toLowerCase()}`} style={{ display: 'inline-block', marginTop: '0.2rem' }}>
                  {issue.priority}
                </span>
              </div>

              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Due Date
                </h5>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {issue.dueDate ? new Date(issue.dueDate).toLocaleDateString() : 'No deadline set'}
                </span>
              </div>

              <div>
                <h5 style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem', fontSize: '0.85rem' }}>
                  Estimated Effort
                </h5>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {issue.estimatedEffort || 1} story points
                </span>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={() => setIsEditing(true)}>
              Edit Details
            </button>
            <button 
              type="button" 
              className="btn btn-secondary btn-danger" 
              onClick={() => {
                if (confirm('Are you sure you want to delete this issue?')) {
                  onDeleteIssue(issue.id);
                  onClose();
                }
              }}
            >
              <Trash2 size={14} /> Delete
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

