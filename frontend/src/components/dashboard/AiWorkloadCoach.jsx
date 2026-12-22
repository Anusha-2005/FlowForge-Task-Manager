import React from 'react';
import {
  AlertCircle, ArrowUpRight, CalendarDays, CheckCircle2, Flag, Layers,
  ListOrdered, Loader2, RefreshCw, Sparkles, Activity
} from 'lucide-react';
import './AiWorkloadCoach.css';

function deadlineFor(task) {
  // A date without a time refers to the viewer's calendar day.
  const date = task.dueDate && new Date(/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)
    ? task.dueDate + 'T00:00:00' : task.dueDate);
  if (!date || Number.isNaN(date.getTime())) {
    const label = task.deadline || 'No deadline';
    return { label, tone: /overdue/i.test(label) ? 'late' : /today|tomorrow|soon/i.test(label) ? 'soon' : '' };
  }

  const today = new Date();
  const day = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = (day(date) - day(today)) / 86400000;
  const formatted = date.toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
  });
  if (days < 0) return { label: 'Overdue · ' + formatted, tone: 'late' };
  if (days === 0) return { label: 'Due today', tone: 'soon' };
  if (days === 1) return { label: 'Due tomorrow', tone: 'soon' };
  if (days <= 3) return { label: 'Due soon · ' + formatted, tone: 'soon' };
  return { label: 'Due ' + formatted, tone: '' };
}

function reasonFor(task, explanation) {
  const phrases = {
    OVERDUE: 'it is overdue',
    DUE_TODAY: 'it is due today',
    DUE_SOON: 'the deadline is close',
    URGENT_PRIORITY: 'it has urgent priority',
    HIGH_PRIORITY: 'it has high priority',
    IN_PROGRESS: 'work has already started',
    LOW_EFFORT: 'it should take relatively little effort'
  };
  const codes = Array.isArray(task.reasonCodes) ? task.reasonCodes.filter(code => typeof code === 'string') : [];
  const reasons = codes.map(code => phrases[code]).filter(Boolean);
  if (reasons.length) return 'Start here because ' + reasons.slice(0, 2).join(' and ') + '.';
  return explanation || codes.map(code => code.replaceAll('_', ' ').toLowerCase()).join(' · ');
}

function TaskRecommendation({ task, onSelectProject, rank, explanation }) {
  const priority = task.priority?.toLowerCase();
  const { label, tone } = deadlineFor(task);
  const effort = task.estimatedEffort;
  return (
    <button type="button" className={rank ? 'coach-task' : 'coach-task coach-focus'}
      disabled={!task.projectId} onClick={() => onSelectProject(task.projectId)}>
      {rank && <span className="coach-rank">{rank}</span>}
      <span className="coach-details">
        <strong>{task.title || 'Untitled task'}</strong>
        <span className="coach-meta">
          {priority && <span data-level={priority}><Flag size={14} />{priority[0].toUpperCase() + priority.slice(1)} priority</span>}
          <span data-level={tone}><CalendarDays size={14} />{label}</span>
          {effort != null && effort !== '' && (
            <span><Layers size={14} />{effort} effort {Number(effort) === 1 ? 'point' : 'points'}</span>
          )}
          {task.projectKey && <span>{task.projectKey}</span>}
        </span>
        {explanation && (
          <span className="coach-why"><b>Why this task? </b>{explanation}</span>
        )}
        {!rank && task.projectId && <span className="coach-link">Open project board <ArrowUpRight size={15} /></span>}
      </span>
      {rank && task.projectId && <ArrowUpRight size={17} aria-label="Open project board" />}
    </button>
  );
}

function Suggestions({ recommendations, loading, onRetry, onSelectProject }) {
  if (loading) return <p role="status"><Loader2 className="coach-spinner" size={18} /> Checking your assigned tasks…</p>;
  if (!recommendations) return (
    <div>
      <p role="alert"><AlertCircle size={18} /> Couldn’t load recommendations.</p>
      <button type="button" className="coach-link" onClick={onRetry}><RefreshCw size={15} /> Try again</button>
    </div>
  );

  const { recommendedTask, explanation, pendingCount, generatedAt, fallbackReason } = recommendations;
  const nextTasks = Array.isArray(recommendations.nextTasks) ? recommendations.nextTasks.filter(Boolean) : [];
  const updated = generatedAt && new Date(generatedAt);
  return (
    <>
      {fallbackReason && <p className="coach-notice">AI couldn’t provide a recommendation. Showing the rule-based ranking.</p>}
      {recommendedTask ? (
        <>
          <h4>Start here</h4>
          <TaskRecommendation task={recommendedTask} onSelectProject={onSelectProject}
            explanation={!fallbackReason && recommendations.engine === 'ai-assisted' && explanation
              ? explanation : reasonFor(recommendedTask, explanation)} />
        </>
      ) : (
        <p role="status"><CheckCircle2 size={18} />
          {pendingCount === 0 && !nextTasks.length ? 'You’re caught up. No open tasks are assigned to you.' : 'No single task was selected.'}
        </p>
      )}
      {nextTasks.length > 0 && (
        <>
          <h4>Up next</h4>
          {nextTasks.map((task, index) => (
            <TaskRecommendation key={task.taskId ?? index} task={task} rank={index + 1} onSelectProject={onSelectProject} />
          ))}
        </>
      )}
      {updated && !Number.isNaN(updated.getTime()) && (
        <small>Updated {updated.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</small>
      )}
    </>
  );
}

export default function AiWorkloadCoach({ recommendations, projects = [], onSelectProject, loading, onRetry }) {
  const ai = recommendations?.engine === 'ai-assisted' && !recommendations.fallbackReason;
  const source = recommendations?.fallbackReason ? 'Rule-based fallback'
    : ai ? 'AI-assisted' : recommendations?.engine === 'rules' ? 'Rule-based' : null;
  const projectInsights = [];
  (projects ?? []).filter(Boolean).forEach(project => {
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
      projectInsights.push({ project, text: `${completion}% complete, ${active} unresolved tasks remain.`, type: 'success' });
    }
  });
  return (
    <section className="ai-coach-section" aria-label="Workload and deadline coach">
      <div className="coach-heading">
        <h3><Sparkles size={20} /> Workload &amp; Deadline Coach</h3>
        {!loading && source && (
          <span className="coach-source">
            {ai ? <Sparkles size={15} /> : <ListOrdered size={16} />}
            {source}
          </span>
        )}
      </div>
      <div className="coach-layout">
        <div aria-live="polite">
          <Suggestions recommendations={recommendations} loading={loading} onRetry={onRetry} onSelectProject={onSelectProject} />
        </div>
        <div className="coach-health">
          <h4><Activity size={16} /> Project health</h4>
          {projectInsights.length ? projectInsights.slice(0, 4).map(({ project, type, text }, index) => (
            <div className="coach-signal" key={project.id + '-' + index}>
              <strong>{project.name}</strong>
              <p>{type === 'warning' && <AlertCircle size={15} />}{text}</p>
              <button type="button" className="coach-link" onClick={() => onSelectProject(project.id)}>
                Open project board <ArrowUpRight size={15} />
              </button>
            </div>
          )) : <p>No projects need attention right now.</p>}
        </div>
      </div>
    </section>
  );
}
