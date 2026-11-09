import React, { useState } from 'react';

export default function CalendarView({
  issues = [],
  onSelectIssue,
  onCreateTaskOnDate
}) {
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  const dayCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    dayCells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    dayCells.push(new Date(year, month, day));
  }

  const now = new Date();
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    <div className="calendar-view-container" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', boxShadow: 'var(--shadow-premium)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>
          {calendarMonth.toLocaleString('default', { month: 'long' })} {year}
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            type="button"
            className="btn btn-secondary" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
            onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
          >
            &larr; Previous
          </button>
          <button 
            type="button"
            className="btn btn-secondary" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
            onClick={() => setCalendarMonth(new Date())}
          >
            Today
          </button>
          <button 
            type="button"
            className="btn btn-secondary" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
            onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
          >
            Next &rarr;
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center', fontWeight: '600', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} style={{ padding: '0.5rem 0' }}>{day}</div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', minHeight: '360px' }}>
        {dayCells.map((date, idx) => {
          if (!date) {
            return <div key={`empty-${idx}`} style={{ background: 'rgba(255,255,255,0.01)', borderRadius: 'var(--radius-sm)', border: '1px solid transparent' }} />;
          }

          const isToday = now.toDateString() === date.toDateString();
          const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
          const isPastDate = dateOnly < todayOnly;

          const dayTasks = issues.filter(issue => {
            if (!issue.dueDate) return false;
            const issueDate = new Date(issue.dueDate);
            return issueDate.getFullYear() === date.getFullYear() &&
                   issueDate.getMonth() === date.getMonth() &&
                   issueDate.getDate() === date.getDate();
          });

          const formattedDate = date.toISOString().substring(0, 10);

          return (
            <div 
              key={date.toISOString()} 
              style={{ 
                background: isToday ? 'rgba(14, 165, 233, 0.05)' : 'rgba(255,255,255,0.02)', 
                border: isToday ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.6rem',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '85px',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
              onClick={() => onCreateTaskOnDate(formattedDate)}
              role="button"
              tabIndex={0}
              title={`Click to add task on ${formattedDate}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: isToday ? '700' : '500', color: isToday ? 'var(--primary)' : 'var(--text-secondary)' }}>
                  {date.getDate()}
                </span>
                {dayTasks.length > 0 && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', overflowY: 'auto', flex: 1, maxHeight: '90px' }}>
                {dayTasks.map(issue => {
                  const isDone = issue.status === 'DONE';
                  const isOverdue = isPastDate && !isDone;

                  return (
                    <div 
                      key={issue.id} 
                      style={{ 
                        fontSize: '0.75rem', 
                        padding: '0.2rem 0.4rem', 
                        borderRadius: '3px', 
                        background: isDone 
                          ? 'rgba(16, 185, 129, 0.1)' 
                          : isOverdue 
                            ? 'rgba(239, 68, 68, 0.15)' 
                            : issue.priority === 'URGENT' 
                              ? 'rgba(239, 68, 68, 0.15)' 
                              : issue.priority === 'HIGH' 
                                ? 'rgba(245, 158, 11, 0.15)' 
                                : 'rgba(255,255,255,0.05)',
                        color: isDone 
                          ? 'var(--success)' 
                          : isOverdue 
                            ? 'var(--danger)' 
                            : issue.priority === 'URGENT' 
                              ? 'var(--danger)' 
                              : issue.priority === 'HIGH' 
                                ? 'var(--warning)' 
                                : 'var(--text-primary)',
                        borderLeft: `3px solid ${
                          isDone 
                            ? 'var(--success)' 
                            : isOverdue 
                              ? 'var(--danger)' 
                              : issue.priority === 'URGENT' 
                                ? 'var(--danger)' 
                                : issue.priority === 'HIGH' 
                                  ? 'var(--warning)' 
                                  : 'var(--text-secondary)'
                        }`,
                        textDecoration: isDone ? 'line-through' : 'none',
                        opacity: isDone ? 0.7 : 1,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectIssue(issue);
                      }}
                      title={`${issue.title} (${isDone ? 'Completed' : issue.priority}${isOverdue ? ' - OVERDUE' : ''})`}
                    >
                      {isOverdue && '⚠️ '}{issue.title}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
