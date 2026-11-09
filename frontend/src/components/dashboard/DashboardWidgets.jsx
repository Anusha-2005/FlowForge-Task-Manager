import React from 'react';

export default function DashboardWidgets({
  enabledWidgets,
  onToggleWidget,
  projects = [],
  projectDetail = null,
  notifications = []
}) {
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Calculate aggregate stats across all projects
  let aggregateTotalTasks = 0;
  let aggregateDoneTasks = 0;
  let aggregateUrgentTasks = 0;

  projects.forEach(p => {
    const st = p.stats || { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
    const total = (st.TODO || 0) + (st.IN_PROGRESS || 0) + (st.IN_REVIEW || 0) + (st.DONE || 0);
    aggregateTotalTasks += total;
    aggregateDoneTasks += st.DONE || 0;
  });

  return (
    <>
      {/* Dashboard Widgets Settings toggles */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.8rem 1.2rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', width: 'fit-content' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Dashboard Widgets:</span>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={enabledWidgets.summary} 
            onChange={e => onToggleWidget('summary', e.target.checked)} 
          /> Summary Statistics
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={enabledWidgets.priorities} 
            onChange={e => onToggleWidget('priorities', e.target.checked)} 
          /> Priority Breakdown
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={enabledWidgets.completion} 
            onChange={e => onToggleWidget('completion', e.target.checked)} 
          /> Completion Rate
        </label>
      </div>

      {/* Widgets Grid */}
      <div className="widgets-grid" style={{ marginBottom: '2rem' }}>
        {enabledWidgets.summary && (
          <div className="widget-card">
            <h4>Task & Workspace Statistics</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PROJECTS</p>
                <p className="widget-stat">{projects.length}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL TASKS</p>
                <p className="widget-stat" style={{ color: 'var(--primary)' }}>
                  {aggregateTotalTasks}
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>UNREAD ALERTS</p>
                <p className="widget-stat" style={{ background: 'linear-gradient(135deg, var(--danger) 0%, var(--warning) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {unreadCount}
                </p>
              </div>
            </div>
          </div>
        )}

        {enabledWidgets.priorities && (() => {
          let low = 0, medium = 0, high = 0, urgent = 0;
          const list = projectDetail?.issues || [];
          list.forEach(i => {
            if (i.priority === 'LOW') low++;
            else if (i.priority === 'MEDIUM') medium++;
            else if (i.priority === 'HIGH') high++;
            else if (i.priority === 'URGENT') urgent++;
          });
          const total = urgent + high + medium + low || 1;

          return (
            <div className="widget-card">
              <h4>Task Priorities {projectDetail ? `(${projectDetail.key})` : '(Open a project for live breakdown)'}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span>Urgent: {urgent}</span>
                  <span>High: {high}</span>
                  <span>Med: {medium}</span>
                  <span>Low: {low}</span>
                </div>
                <div style={{ display: 'flex', height: '8px', borderRadius: '4px', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', marginTop: '0.4rem' }}>
                  <div style={{ width: `${(urgent / total) * 100}%`, background: 'var(--danger)' }} />
                  <div style={{ width: `${(high / total) * 100}%`, background: 'var(--warning)' }} />
                  <div style={{ width: `${(medium / total) * 100}%`, background: 'var(--primary)' }} />
                  <div style={{ width: `${(low / total) * 100}%`, background: 'var(--success)' }} />
                </div>
              </div>
            </div>
          );
        })()}

        {enabledWidgets.completion && (() => {
          const list = projectDetail?.issues || [];
          const total = list.length > 0 ? list.length : aggregateTotalTasks;
          const done = list.length > 0 ? list.filter(i => i.status === 'DONE').length : aggregateDoneTasks;
          const rate = total > 0 ? Math.round((done / total) * 100) : 0;
          return (
            <div className="widget-card">
              <h4>Completion Rate {projectDetail ? `(${projectDetail.key})` : '(All Projects)'}</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.4rem' }}>
                <p className="widget-stat" style={{ fontSize: '2.4rem' }}>{rate}%</p>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                    {done} of {total} tasks completed
                  </p>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${rate}%` }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </>
  );
}
