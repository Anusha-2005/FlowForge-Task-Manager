import React, { useState } from 'react';
import { FolderPlus, Trash2, AlertCircle, Sparkles } from 'lucide-react';

export default function DashboardPage({
  projects = [],
  projectDetail = null,
  notifications = [],
  myAssignedIssues = [],
  onSelectProject,
  onOpenNewProjectModal,
  onDeleteProject
}) {
  const [enabledWidgets, setEnabledWidgets] = useState({
    summary: true,
    priorities: true,
    completion: true
  });
  const [selectedAnalyticsProjectId, setSelectedAnalyticsProjectId] = useState('all');

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div>
      <div className="dashboard-header">
        <h2>My Projects</h2>
        <button 
          type="button"
          className="btn btn-primary" 
          onClick={onOpenNewProjectModal}
        >
          <FolderPlus size={16} /> New Project
        </button>
      </div>

      {/* Dashboard Widgets Settings toggles */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.8rem 1.2rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', width: 'fit-content' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Dashboard Widgets:</span>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={enabledWidgets.summary} 
            onChange={e => setEnabledWidgets(prev => ({ ...prev, summary: e.target.checked }))} 
          /> Summary
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={enabledWidgets.priorities} 
            onChange={e => setEnabledWidgets(prev => ({ ...prev, priorities: e.target.checked }))} 
          /> Priority Breakdown
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={enabledWidgets.completion} 
            onChange={e => setEnabledWidgets(prev => ({ ...prev, completion: e.target.checked }))} 
          /> Completion Rate
        </label>
      </div>

      {/* Widgets Grid */}
      <div className="widgets-grid" style={{ marginBottom: '2rem' }}>
        {enabledWidgets.summary && (
          <div className="widget-card">
            <h4>Summary Metrics</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL PROJECTS</p>
                <p className="widget-stat">{projects.length}</p>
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
              <h4>Task Priorities {projectDetail ? `(${projectDetail.key})` : '(Enter a Project to view)'}</h4>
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
          const total = list.length;
          const done = list.filter(i => i.status === 'DONE').length;
          const rate = total > 0 ? Math.round((done / total) * 100) : 0;
          return (
            <div className="widget-card">
              <h4>Completion Rate {projectDetail ? `(${projectDetail.key})` : ''}</h4>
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

      {/* --- AI WORKLOAD COACH PANEL --- */}
      <div className="ai-coach-section" style={{ background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(16, 185, 129, 0.08) 100%)', border: '1px solid rgba(14, 165, 233, 0.2)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-premium)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.1, pointerEvents: 'none' }}>
          <Sparkles size={120} color="var(--primary)" />
        </div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Sparkles size={18} style={{ color: '#f59e0b' }} /> ✨ AI Workload & Deadline Coach
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          
          {/* PERSONAL TASK RECOMMENDATIONS */}
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.2rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.8rem', color: 'var(--text-secondary)' }}>
              🎯 Your Priority Recommendations
            </h4>
            {(() => {
              if (myAssignedIssues.length === 0) {
                return (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>
                    No pending tasks assigned to you. Take a task from a project board to begin!
                  </p>
                );
              }

              const scoredTasks = myAssignedIssues.map(issue => {
                let score = 0;
                let deadlineText = '';
                let isOverdue = false;
                if (issue.dueDate) {
                  const due = new Date(issue.dueDate);
                  const now = new Date();
                  const diffTime = due.getTime() - now.getTime();
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  
                  if (diffDays < 0) {
                    score += 100;
                    isOverdue = true;
                    deadlineText = `Overdue by ${Math.abs(diffDays)} day(s)`;
                  } else if (diffDays === 0) {
                    score += 90;
                    deadlineText = 'Due TODAY';
                  } else if (diffDays === 1) {
                    score += 80;
                    deadlineText = 'Due tomorrow';
                  } else if (diffDays <= 3) {
                    score += 50;
                    deadlineText = `Due in ${diffDays} days`;
                  } else if (diffDays <= 7) {
                    score += 20;
                    deadlineText = `Due in ${diffDays} days`;
                  } else {
                    score += 5;
                    deadlineText = `Due in ${diffDays} days`;
                  }
                } else {
                  deadlineText = 'No deadline set';
                }

                if (issue.priority === 'URGENT') score += 40;
                else if (issue.priority === 'HIGH') score += 20;
                else if (issue.priority === 'MEDIUM') score += 10;
                
                if (issue.status === 'IN_PROGRESS') score += 15;
                else if (issue.status === 'IN_REVIEW') score += 5;
                else if (issue.status === 'TODO') score += 10;

                const effort = issue.estimatedEffort || 1;
                score += (5 / effort); 

                return { ...issue, score, deadlineText, isOverdue };
              });

              scoredTasks.sort((a, b) => b.score - a.score);
              const topTask = scoredTasks[0];
              const runnerUps = scoredTasks.slice(1, 4);

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ background: 'rgba(14, 165, 233, 0.05)', border: '1px solid rgba(14, 165, 233, 0.15)', borderRadius: 'var(--radius-sm)', padding: '0.8rem 1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: '700', letterSpacing: '0.05em' }}>
                      🏆 Recommended Next Action
                    </span>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: '600', margin: '0.2rem 0 0.4rem 0', color: 'var(--text-primary)' }}>
                      {topTask.title} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({topTask.projectKey})</span>
                    </h5>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.4' }}>
                      Why? This is an <strong>{topTask.priority}</strong> priority task in <strong>{topTask.status.replace('_', ' ')}</strong> status, marked as <strong>{topTask.deadlineText}</strong> (Effort: {topTask.estimatedEffort || 1} story points).
                    </p>
                    <span 
                      style={{ fontSize: '0.75rem', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.4rem', display: 'inline-block' }}
                      onClick={() => onSelectProject(topTask.projectId)}
                    >
                      Jump to board &rarr;
                    </span>
                  </div>

                  {runnerUps.length > 0 && (
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600', display: 'block', marginBottom: '0.4rem' }}>
                        Next in Queue:
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {runnerUps.map((t, idx) => (
                          <div 
                            key={t.id} 
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.02)', fontSize: '0.8rem', cursor: 'pointer' }}
                            onClick={() => onSelectProject(t.projectId)}
                          >
                            <span style={{ color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                              {idx + 2}. {t.title}
                            </span>
                            <span style={{ fontSize: '0.7rem', color: t.priority === 'URGENT' ? 'var(--danger)' : t.priority === 'HIGH' ? 'var(--warning)' : 'var(--text-muted)' }}>
                              {t.deadlineText}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '0.6rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    You have <strong>{myAssignedIssues.length} pending task(s)</strong> assigned to you.
                  </div>
                </div>
              );
            })()}
          </div>

          {/* PROJECT-LEVEL DIAGNOSTICS */}
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.2rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.8rem', color: 'var(--text-secondary)' }}>
              💡 Project Health & Schedule Insights
            </h4>
            {(() => {
              const recommendations = [];

              projects.forEach(p => {
                const st = p.stats || { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
                const unresolved = (st.TODO || 0) + (st.IN_PROGRESS || 0) + (st.IN_REVIEW || 0);
                const total = unresolved + (st.DONE || 0);
                const completionRate = total > 0 ? Math.round((st.DONE / total) * 100) : 0;

                if (unresolved > 4) {
                  recommendations.push({
                    type: 'warning',
                    text: `High Workload Alert on project "${p.name}": There are ${unresolved} active unresolved tasks. Consider assigning them to other team members or splitting phases.`,
                    project: p
                  });
                }

                const sp = p.sprints || { PLANNED: 0, ACTIVE: 0, COMPLETED: 0 };
                if (sp.PLANNED > 0 && sp.ACTIVE === 0) {
                  recommendations.push({
                    type: 'info',
                    text: `Schedule Optimization: "${p.name}" has planned phases but no active phase running. Start a phase to boost team momentum.`,
                    project: p
                  });
                }

                if (completionRate >= 60 && completionRate < 100 && unresolved > 0) {
                  recommendations.push({
                    type: 'success',
                    text: `Boost Velocity: "${p.name}" is ${completionRate}% complete! Prioritize the remaining ${unresolved} task(s) to close this development cycle.`,
                    project: p
                  });
                }
              });

              if (recommendations.length === 0) {
                return (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, fontStyle: 'italic' }}>
                    All projects are healthy! Workloads are optimal, and no immediate schedule adjustments are needed.
                  </p>
                );
              }

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {recommendations.slice(0, 3).map((rec, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.6rem', background: 'rgba(255,255,255,0.01)', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-sm)', borderLeft: `3px solid ${rec.type === 'warning' ? '#ef4444' : rec.type === 'success' ? '#10b981' : '#0ea5e9'}`, alignItems: 'flex-start' }}>
                      <div style={{ fontSize: '0.95rem', marginTop: '-2px' }}>
                        {rec.type === 'warning' ? '⚠️' : rec.type === 'success' ? '🎯' : '💡'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', margin: 0, lineHeight: '1.4' }}>{rec.text}</p>
                        <span 
                          style={{ fontSize: '0.7rem', color: 'var(--text-muted)', cursor: 'pointer', textDecoration: 'underline', marginTop: '0.2rem', display: 'inline-block' }}
                          onClick={() => onSelectProject(rec.project.id)}
                        >
                          Go to Project Board &rarr;
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

        </div>
      </div>

      {/* --- DASHBOARD ANALYTICS SECTION --- */}
      <div className="analytics-section" style={{ background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-premium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📊 Analytics Overview
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Project:</span>
            <select 
              className="form-control"
              style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              value={selectedAnalyticsProjectId}
              onChange={e => setSelectedAnalyticsProjectId(e.target.value)}
            >
              <option value="all">All Projects (Aggregated)</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
              ))}
            </select>
          </div>
        </div>

        {(() => {
          let todo = 0, inProgress = 0, inReview = 0, done = 0;
          let plannedPhases = 0, activePhases = 0, completedPhases = 0;

          if (selectedAnalyticsProjectId === 'all') {
            projects.forEach(p => {
              const st = p.stats || { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
              todo += st.TODO || 0;
              inProgress += st.IN_PROGRESS || 0;
              inReview += st.IN_REVIEW || 0;
              done += st.DONE || 0;

              const sp = p.sprints || { PLANNED: 0, ACTIVE: 0, COMPLETED: 0 };
              plannedPhases += sp.PLANNED || 0;
              activePhases += sp.ACTIVE || 0;
              completedPhases += sp.COMPLETED || 0;
            });
          } else {
            const p = projects.find(proj => proj.id === selectedAnalyticsProjectId);
            if (p) {
              const st = p.stats || { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
              todo = st.TODO || 0;
              inProgress = st.IN_PROGRESS || 0;
              inReview = st.IN_REVIEW || 0;
              done = st.DONE || 0;

              const sp = p.sprints || { PLANNED: 0, ACTIVE: 0, COMPLETED: 0 };
              plannedPhases = sp.PLANNED || 0;
              activePhases = sp.ACTIVE || 0;
              completedPhases = sp.COMPLETED || 0;
            }
          }

          const totalTasks = todo + inProgress + inReview + done;
          const totalPhases = plannedPhases + activePhases + completedPhases;

          if (totalTasks === 0 && totalPhases === 0) {
            return (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No tasks or phases created yet. Create a project and add tasks to see metrics.
              </div>
            );
          }

          const todoPct = totalTasks > 0 ? Math.round((todo / totalTasks) * 100) : 0;
          const progressPct = totalTasks > 0 ? Math.round((inProgress / totalTasks) * 100) : 0;
          const reviewPct = totalTasks > 0 ? Math.round((inReview / totalTasks) * 100) : 0;
          const donePct = totalTasks > 0 ? Math.round((done / totalTasks) * 100) : 0;

          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
              
              {/* Task Status Distribution Card */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: '1.2rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  Task Status Distribution
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      <span>To Do ({todo})</span>
                      <span>{todoPct}%</span>
                    </div>
                    <div className="progress-bar-container" style={{ height: '8px' }}>
                      <div className="progress-bar-fill" style={{ width: `${todoPct}%`, background: 'var(--text-muted)' }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      <span>In Progress ({inProgress})</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="progress-bar-container" style={{ height: '8px' }}>
                      <div className="progress-bar-fill" style={{ width: `${progressPct}%`, background: 'var(--primary)' }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      <span>In Review ({inReview})</span>
                      <span>{reviewPct}%</span>
                    </div>
                    <div className="progress-bar-container" style={{ height: '8px' }}>
                      <div className="progress-bar-fill" style={{ width: `${reviewPct}%`, background: 'var(--warning)' }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      <span>Completed Tasks ({done})</span>
                      <span>{donePct}%</span>
                    </div>
                    <div className="progress-bar-container" style={{ height: '8px' }}>
                      <div className="progress-bar-fill" style={{ width: `${donePct}%`, background: 'var(--success)' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Phase Progress Card */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: '1.2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                    Timeframe Phase Analytics
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.8rem', textAlign: 'center', marginBottom: '1rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.6rem', borderRadius: '4px' }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0 }}>PLANNED</p>
                      <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0.2rem 0 0 0', color: 'var(--primary)' }}>{plannedPhases}</p>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.6rem', borderRadius: '4px' }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0 }}>ACTIVE</p>
                      <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0.2rem 0 0 0', color: 'var(--warning)' }}>{activePhases}</p>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.6rem', borderRadius: '4px' }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0 }}>COMPLETED</p>
                      <p style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0.2rem 0 0 0', color: 'var(--success)' }}>{completedPhases}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                    <span>Phase Completion Rate</span>
                    <span>{totalPhases > 0 ? Math.round((completedPhases / totalPhases) * 100) : 0}%</span>
                  </div>
                  <div className="progress-bar-container" style={{ height: '8px' }}>
                    <div className="progress-bar-fill" style={{ width: `${totalPhases > 0 ? Math.round((completedPhases / totalPhases) * 100) : 0}%`, background: 'var(--success)' }} />
                  </div>
                </div>
              </div>

            </div>
          );
        })()}
      </div>

      {/* Projects Grid */}
      <div className="project-grid">
        {projects.map(proj => (
          <div 
            key={proj.id} 
            className="project-card" 
            onClick={() => onSelectProject(proj.id)}
          >
            <div className="project-meta">
              <span className="project-key">{proj.key}</span>
              <h3>{proj.name}</h3>
              <p className="project-desc">{proj.description || 'No description provided.'}</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                className="btn btn-secondary btn-danger" 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={e => onDeleteProject(proj.id, e)}
                title="Delete Project"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <AlertCircle size={32} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
            <p>No projects found. Create your first project to start tracking tasks!</p>
          </div>
        )}
      </div>
    </div>
  );
}
