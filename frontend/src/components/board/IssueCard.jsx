import React from 'react';

export default function IssueCard({
  issue,
  onSelect,
  onDragStart,
  onDragOverCard,
  onDropOnCard
}) {
  return (
    <div 
      className="card-item"
      draggable
      onDragStart={e => onDragStart(e, issue.id)}
      onDragOver={onDragOverCard}
      onDrop={e => onDropOnCard(e, issue)}
      onClick={() => onSelect(issue)}
      role="button"
      tabIndex={0}
    >
      <h4 className="card-title">{issue.title}</h4>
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

