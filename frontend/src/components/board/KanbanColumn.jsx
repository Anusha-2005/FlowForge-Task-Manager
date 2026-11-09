import React from 'react';
import IssueCard from './IssueCard';

const STATUS_LABELS = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Completed'
};

export default function KanbanColumn({
  status,
  issues = [],
  loading = false,
  isDragOver = false,
  onDragOver,
  onDragLeave,
  onDrop,
  onSelectIssue,
  onDragStart,
  onDragOverCard,
  onDropOnCard
}) {
  const displayTitle = STATUS_LABELS[status] || status.replace('_', ' ');

  return (
    <div 
      className="board-col"
      onDragOver={e => onDragOver(e, status)}
      onDragLeave={onDragLeave}
      onDrop={e => onDrop(e, status)}
    >
      <div className="col-header">
        <span className="col-title">{displayTitle}</span>
        <span className="col-count">{issues.length}</span>
      </div>

      <div className={`col-cards ${isDragOver ? 'drag-over' : ''}`}>
        {loading ? (
          <>
            <div className="skeleton-card animate-pulse" />
            <div className="skeleton-card animate-pulse" />
          </>
        ) : issues.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
            No tasks in {displayTitle}
          </div>
        ) : (
          issues.map(issue => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onSelect={onSelectIssue}
              onDragStart={onDragStart}
              onDragOverCard={onDragOverCard}
              onDropOnCard={onDropOnCard}
            />
          ))
        )}
      </div>
    </div>
  );
}
