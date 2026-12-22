import React from 'react';
import { Sparkles, ArrowUpRight, AlertCircle, Clock3, RefreshCw } from 'lucide-react';

const cardStyle = {
  background: 'rgba(255,255,255,0.025)',
  padding: '1.2rem',
  borderRadius: 'var(--radius-md)',
  border: '1px solid rgba(255,255,255,0.06)'
};

function TaskRecommendation({ task, index, onSelectProject }) {
  if (!task) return null;
  const isTop = index === 0;
  return (
    <button
      type="button"
      onClick={() => task.projectId && onSelectProject(task.projectId)}
      disabled={!task.projectId}
      style={{
        width: '100%', textAlign: 'left', color: 'inherit', cursor: task.projectId ? 'pointer' : 'default',
        background: isTop ? 'rgba(14,165,233,0.07)' : 'rgba(255,255,255,0.015)',
        border: '1px solid rgba(14,165,233,0.16)', borderRadius: 'var(--radius-sm)',
        padding: '0.85rem', marginBottom: '0.55rem'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
        <strong style={{ fontSize: '0.88rem' }}>{index + 1}. {task.title}</strong>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{task.priority}</span>
      </div>
      <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', margin: '0.45rem 0 0', lineHeight: 1.45 }}>
        <Clock3 size={12} style={{ verticalAlign: 'middle' }} /> {task.deadline}
        {task.projectKey ? ` · ${task.projectKey}` : ''}
        {task.estimatedEffort ? ` · ${task.estimatedEffort} effort points` : ''}
      </p>
      {task.reasonCodes?.length > 0 && (
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.35rem 0 0' }}>
          Based on: {task.reasonCodes.join(', ').replaceAll('_', ' ').toLowerCase()}
        </p>
      )}
    </button>
  );
}

export default function AiWorkloadCoach({ recommendations, projects = [], onSelectProject }) {
  const tasks = recommendations?.recommendedTask
    ? [recommendations.recommendedTask, ...(recommendations.nextTasks || [])]
    : [];

  const projectInsights = [];
  projects.forEach(project => {
    const stats = project.stats || {};
    const active = (stats.TODO || 0) + (stats.IN_PROGRESS || 0) + (stats.IN_REVIEW || 0);
    const total = active + (stats.DONE || 0);
    const completion = total ? Math.round(((stats.DONE || 0) / total) * 100) : 0;
    if (active > 4) projectInsights.push({ project, text: `${active} unresolved tasks need attention.`, type: 'warning' });
    const sprints = project.sprints || {};
    if ((sprints.PLANNED || 0) > 0 && !(sprints.ACTIVE || 0)) {
      projectInsights.push({ project, text: 'Planned phases exist but no phase is active.', type: 'info' });
    }
    if (completion >= 60 && completion < 100 && active > 0) {
      projectInsights.push({ project, text: `${completion}% complete — ${active} unresolved tasks remain.`, type: 'success' });
    }
  });

  return (
    <section className="ai-coach-section" style={{
      background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(16,185,129,0.07))',
      border: '1px solid rgba(14,165,233,0.2)', borderRadius: 'var(--radius-lg)',
      padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-premium)'
    }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
        <Sparkles size={19} color="#f59e0b" /> Workload & Deadline Coach
        <span style={{ marginLeft: 'auto', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', border: '1px solid currentColor', borderRadius: 20, padding: '0.2rem 0.55rem' }}>
          {recommendations?.engine === 'rules' ? 'RULE-BASED' : 'WAITING'}
        </span>
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem' }}>
        <div style={cardStyle}>
          <h4 style={{ margin: '0 0 0.8rem', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>🎯 Recommended next actions</h4>
          {tasks.length ? tasks.map((task, index) => (
            <TaskRecommendation key={task.taskId} task={task} index={index} onSelectProject={onSelectProject} />
          )) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              {recommendations ? 'No unresolved tasks are currently assigned to you.' : 'Recommendations are not available yet. Refresh the dashboard after signing in.'}
            </p>
          )}
          {recommendations?.explanation && (
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.7rem 0 0', lineHeight: 1.45 }}>
              {recommendations.explanation}
            </p>
          )}
          {recommendations?.generatedAt && (
            <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: '0.4rem 0 0' }}>
              Updated {new Date(recommendations.generatedAt).toLocaleString()}
            </p>
          )}
        </div>
        <div style={cardStyle}>
          <h4 style={{ margin: '0 0 0.8rem', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>💡 Project health signals</h4>
          {projectInsights.length ? projectInsights.slice(0, 4).map((item, index) => (
            <div key={`${item.project.id}-${index}`} style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start', padding: '0.6rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {item.type === 'warning' ? <AlertCircle size={15} color="#ef4444" /> : <ArrowUpRight size={15} color="var(--primary)" />}
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  <strong>{item.project.name}:</strong> {item.text}
                </p>
                <button type="button" onClick={() => onSelectProject(item.project.id)} style={{ border: 0, padding: 0, marginTop: '0.25rem', background: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.7rem' }}>
                  Open project board →
                </button>
              </div>
            </div>
          )) : (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No immediate project health signals from the available project metrics.</p>
          )}
        </div>
      </div>
    </section>
  );
}
