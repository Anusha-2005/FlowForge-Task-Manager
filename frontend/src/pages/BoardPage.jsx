import React, { useState } from 'react';
import { Calendar, Plus, Play, CheckCircle } from 'lucide-react';
import KanbanColumn from '../components/board/KanbanColumn';
import CalendarView from '../components/board/CalendarView';

const ALL_COLUMNS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

export default function BoardPage({
  projectDetail,
  boardLoading = false,
  onOpenNewSprintModal,
  onOpenNewIssueModal,
  onSelectIssue,
  onStartSprint,
  onCompleteSprint,
  onMoveIssue,
  onReorderIssues,
  onCreateTaskOnDate
}) {
  const [boardViewMode, setBoardViewMode] = useState('kanban'); // 'kanban' or 'calendar'
  const [selectedSprintFilter, setSelectedSprintFilter] = useState('all');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Drag-and-drop states
  const [dragOverCol, setDragOverCol] = useState(null);
  const [draggingIssueId, setDraggingIssueId] = useState(null);

  if (!projectDetail) return null;

  const totalTasks = projectDetail.issues?.length || 0;
  const doneTasks = projectDetail.issues?.filter(i => i.status === 'DONE').length || 0;
  const progressPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e, issueId) => {
    e.dataTransfer.setData('text/plain', issueId);
    setDraggingIssueId(issueId);
  };

  const handleDragOver = (e, columnStatus) => {
    e.preventDefault();
    setDragOverCol(columnStatus);
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    const issueId = e.dataTransfer.getData('text/plain');
    if (!issueId) return;
    onMoveIssue(issueId, targetStatus);
  };

  const handleDragOverCard = (e) => {
    e.preventDefault();
  };

  const handleDropOnCard = (e, targetIssue) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCol(null);
    if (!draggingIssueId || draggingIssueId === targetIssue.id) return;
    onReorderIssues(draggingIssueId, targetIssue);
  };

  // Determine which columns to show in Kanban view
  const visibleColumns = selectedStatusFilter === 'ALL'
    ? ALL_COLUMNS
    : ALL_COLUMNS.filter(col => col === selectedStatusFilter);

  // Common filter function for both Kanban and Calendar views
  const filterIssue = (issue) => {
    if (selectedStatusFilter !== 'ALL' && issue.status !== selectedStatusFilter) return false;
    if (selectedPriorityFilter !== 'ALL' && issue.priority !== selectedPriorityFilter) return false;
    if (selectedSprintFilter === 'backlog' && issue.sprintId) return false;
    if (selectedSprintFilter !== 'all' && selectedSprintFilter !== 'backlog' && issue.sprintId !== selectedSprintFilter) return false;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchTitle = issue.title.toLowerCase().includes(query);
      const matchDesc = (issue.description || '').toLowerCase().includes(query);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  };

  const filteredCalendarIssues = (projectDetail.issues || []).filter(filterIssue);

  return (
    <div className="board-container">
      {/* Board Header */}
      <div className="board-header">
        <div className="board-info">
          <h2>
            {projectDetail.name} <span className="project-key" style={{ marginBottom: 0 }}>{projectDetail.key}</span>
          </h2>
          <p>{projectDetail.description || 'No description provided.'}</p>
          
          {/* Project Progress Meter */}
          <div style={{ marginTop: '0.8rem', width: '280px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
              <span>Project Progress</span>
              <span>{progressPct}% ({doneTasks}/{totalTasks})</span>
            </div>
            <div className="progress-bar-container" style={{ height: '5px' }}>
              <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
            <button 
              type="button"
              className={`btn ${boardViewMode === 'kanban' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 0.8rem', borderRadius: 0, fontSize: '0.85rem' }}
              onClick={() => setBoardViewMode('kanban')}
            >
              Kanban
            </button>
            <button 
              type="button"
              className={`btn ${boardViewMode === 'calendar' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 0.8rem', borderRadius: 0, fontSize: '0.85rem' }}
              onClick={() => setBoardViewMode('calendar')}
            >
              Calendar
            </button>
          </div>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={onOpenNewSprintModal}
          >
            <Calendar size={16} /> Add Phase
          </button>
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={onOpenNewIssueModal}
          >
            <Plus size={16} /> Create Task
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="board-filters" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
        <div style={{ flex: '1', minWidth: '200px' }}>
          <input 
            type="text" 
            placeholder="Search by task name or description..." 
            className="form-control"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status:</span>
            <select 
              className="form-control" 
              style={{ padding: '0.4rem 0.8rem', width: 'auto' }}
              value={selectedStatusFilter}
              onChange={e => setSelectedStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="DONE">Completed</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Priority:</span>
            <select 
              className="form-control" 
              style={{ padding: '0.4rem 0.8rem', width: 'auto' }}
              value={selectedPriorityFilter}
              onChange={e => setSelectedPriorityFilter(e.target.value)}
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          {/* Phase Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Phase:</span>
            <select 
              className="form-control" 
              style={{ padding: '0.4rem 0.8rem', width: 'auto', minWidth: '140px' }}
              value={selectedSprintFilter}
              onChange={e => setSelectedSprintFilter(e.target.value)}
            >
              <option value="all">All Phases</option>
              <option value="backlog">Backlog (No Phase)</option>
              {(projectDetail.sprints || []).map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Phase / Sprint Bar */}
      {projectDetail.sprints && projectDetail.sprints.length > 0 && (
        <div className="sprint-section" style={{ marginTop: 0 }}>
          <div className="sprint-info">
            <h3>
              <span className={`sprint-badge ${projectDetail.sprints[0].status.toLowerCase()}`}>
                {projectDetail.sprints[0].status}
              </span>
              {projectDetail.sprints[0].name}
            </h3>
            <p className="sprint-dates">
              Duration: {new Date(projectDetail.sprints[0].startDate).toLocaleDateString()} - {new Date(projectDetail.sprints[0].endDate).toLocaleDateString()}
            </p>

            {/* Phase Progress Bar */}
            {(() => {
              const activePhase = projectDetail.sprints[0];
              const phaseTasks = projectDetail.issues?.filter(i => i.sprintId === activePhase.id) || [];
              const phaseTotal = phaseTasks.length;
              const phaseDone = phaseTasks.filter(i => i.status === 'DONE').length;
              const phasePct = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;
              return (
                <div style={{ marginTop: '0.6rem', width: '220px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.15rem' }}>
                    <span>Phase Progress</span>
                    <span>{phasePct}% ({phaseDone}/{phaseTotal})</span>
                  </div>
                  <div className="progress-bar-container" style={{ height: '4px' }}>
                    <div className="progress-bar-fill" style={{ width: `${phasePct}%` }} />
                  </div>
                </div>
              );
            })()}
          </div>
          <div>
            {projectDetail.sprints[0].status === 'PLANNED' && (
              <button 
                type="button"
                className="btn btn-primary" 
                onClick={() => onStartSprint(projectDetail.sprints[0].id)}
              >
                <Play size={14} /> Start Phase
              </button>
            )}
            {projectDetail.sprints[0].status === 'ACTIVE' && (
              <button 
                type="button"
                className="btn btn-success" 
                onClick={() => onCompleteSprint(projectDetail.sprints[0].id)}
              >
                <CheckCircle size={14} /> Complete Phase
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Board View: Kanban or Calendar */}
      {boardViewMode === 'kanban' ? (
        <div className="board-columns">
          {visibleColumns.map(status => {
            const columnIssues = (projectDetail.issues || []).filter(i => {
              if (i.status !== status) return false;
              return filterIssue(i);
            });

            return (
              <KanbanColumn
                key={status}
                status={status}
                issues={columnIssues}
                loading={boardLoading}
                isDragOver={dragOverCol === status}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onSelectIssue={onSelectIssue}
                onDragStart={handleDragStart}
                onDragOverCard={handleDragOverCard}
                onDropOnCard={handleDropOnCard}
              />
            );
          })}
        </div>
      ) : (
        <CalendarView
          issues={filteredCalendarIssues}
          onSelectIssue={onSelectIssue}
          onCreateTaskOnDate={onCreateTaskOnDate}
        />
      )}
    </div>
  );
}
