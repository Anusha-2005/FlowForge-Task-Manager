import React from 'react';
import { Calendar, AlertCircle } from 'lucide-react';

export default function IssueCard({
  issue,
  onSelect,
  onDragStart,
  onDragOverCard,
  onDropOnCard
}) {
  const isCompleted = issue.status === 'DONE';
  let isOverdue = false;
  let isDueToday = false;
  let deadlineText = null;

  if (issue.dueDate && !isCompleted) {
    const due = new Date(issue.dueDate);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDateOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    const diffTime = dueDateOnly.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      isOverdue = true;
      deadlineText = `${Math.abs(diffDays)}d overdue`;
    } else if (diffDays === 0) {
      isDueToday = true;
      deadlineText = 'Due today';
    } else if (diffDays === 1) {
      deadlineText = 'Due tomorrow';
    } else {
      deadlineText = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  }

  return (
    <div 
      className={`card-item ${isOverdue ? 'card-overdue' : ''}`}
      draggable
      onDragStart={e => onDragStart(e, issue.id)}
      onDragOver={onDragOverCard}
      onDrop={e => onDropOnCard(e, issue)}
      onClick={() => onSelect(issue)}
      role="button"
      tabIndex={0}
      style={{
        borderLeft: isOverdue ? '3px solid #ef4444' : undefined
      }}
    >
      <h4 className="card-title">{issue.title}</h4>
      
      {/* Deadline / Overdue Tag */}
      {deadlineText && (
        <div style={{ margin: '0.4rem 0' }}>
          {isOverdue ? (
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px', 
              background: 'rgba(239, 68, 68, 0.15)', 
              color: '#ef4444', 
              border: '1px solid rgba(239, 68, 68, 0.3)', 
              borderRadius: '4px', 
              padding: '2px 6px', 
              fontSize: '0.7rem', 
              fontWeight: '600' 
            }}>
              <AlertCircle size={11} /> {deadlineText}
            </span>
          ) : (
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px', 
              color: isDueToday ? 'var(--warning)' : 'var(--text-muted)', 
              fontSize: '0.7rem' 
            }}>
              <Calendar size={11} /> {deadlineText}
            </span>
          )}
        </div>
      )}

      <div className="card-footer">
        <span className={`priority-tag ${issue.priority.toLowerCase()}`}>
          {issue.priority}
        </span>
        {issue.estimatedEffort && (
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {issue.estimatedEffort} pts
          </span>
        )}
      </div>
    </div>
  );
}
