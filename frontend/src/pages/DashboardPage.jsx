import React, { useState } from 'react';
import { FolderPlus, AlertCircle } from 'lucide-react';
import DashboardWidgets from '../components/dashboard/DashboardWidgets';
import AiWorkloadCoach from '../components/dashboard/AiWorkloadCoach';
import DashboardAnalytics from '../components/dashboard/DashboardAnalytics';
import ProjectCard from '../components/dashboard/ProjectCard';

export default function DashboardPage({
  projects = [],
  projectDetail = null,
  notifications = [],
  myAssignedIssues = [],
  coach,
  onRetryCoach,
  onSelectProject,
  onOpenNewProjectModal,
  onDeleteProject
}) {
  const [enabledWidgets, setEnabledWidgets] = useState({
    summary: true,
    priorities: true,
    completion: true
  });

  const handleToggleWidget = (widgetKey, isChecked) => {
    setEnabledWidgets(prev => ({ ...prev, [widgetKey]: isChecked }));
  };

  return (
    <div>
      {/* Dashboard Top Header */}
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

      {/* Metrics & Priority Widgets */}
      <DashboardWidgets
        enabledWidgets={enabledWidgets}
        onToggleWidget={handleToggleWidget}
        projects={projects}
        projectDetail={projectDetail}
        notifications={notifications}
      />

      {/* AI Workload & Deadline Coach */}
      <AiWorkloadCoach
        myAssignedIssues={myAssignedIssues}
        recommendations={coach?.recommendations}
        loading={coach?.loading}
        onRetry={onRetryCoach}
        projects={projects}
        onSelectProject={onSelectProject}
      />

      {/* Project & Phase Analytics */}
      <DashboardAnalytics projects={projects} />

      {/* Projects Grid */}
      <div className="project-grid">
        {projects.map(proj => (
          <ProjectCard
            key={proj.id}
            project={proj}
            onSelect={onSelectProject}
            onDelete={onDeleteProject}
          />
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
