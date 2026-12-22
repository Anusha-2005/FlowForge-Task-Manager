import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import io from 'socket.io-client';

// Context Providers & Hooks
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';

// Services
import { projectService } from './services/projectService';
import { sprintService } from './services/sprintService';
import { issueService } from './services/issueService';
import { notificationService } from './services/notificationService';
import { userService } from './services/userService';
import { workloadCoachService } from './services/workloadCoachService';

// Common Components
import LoadingSpinner from './components/common/LoadingSpinner';
import ToastContainer from './components/common/ToastContainer';

// Layout & Onboarding
import Header from './components/layout/Header';
import TourTooltip from './components/onboarding/TourTooltip';

// Modals
import NewProjectModal from './components/modals/NewProjectModal';
import NewSprintModal from './components/modals/NewSprintModal';
import NewIssueModal from './components/modals/NewIssueModal';
import IssueDetailModal from './components/modals/IssueDetailModal';

// Pages
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import BoardPage from './pages/BoardPage';
import ProfilePage from './pages/ProfilePage';

function AppContent() {
  const { user, token, loading: authLoading, logout } = useAuth();
  const { showToast } = useToast();

  // Navigation & Project selection
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard', 'board', 'profile'
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [projectDetail, setProjectDetail] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [myAssignedIssues, setMyAssignedIssues] = useState([]);
  const [coach, setCoach] = useState({ loading: true });
  const coachRequest = React.useRef(0);
  const loadCoach = useCallback(async () => {
    const request = ++coachRequest.current;
    setCoach({ loading: true });
    try {
      const recommendations = await workloadCoachService.getRecommendations();
      if (request === coachRequest.current) setCoach({ loading: false, recommendations });
    } catch {
      if (request === coachRequest.current) setCoach({ loading: false });
    }
  }, []);
  const [boardLoading, setBoardLoading] = useState(false);

  // Modals state
  const [showNewProjModal, setShowNewProjModal] = useState(false);
  const [showNewSprintModal, setShowNewSprintModal] = useState(false);
  const [showNewIssueModal, setShowNewIssueModal] = useState(false);
  const [showIssueDetailModal, setShowIssueDetailModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [modalDueDate, setModalDueDate] = useState('');

  // Notifications & Realtime Socket
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  // Theme & Tour
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [tourStep, setTourStep] = useState(null);

  // Apply theme class to document body
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Trigger Onboarding Tour on first login
  useEffect(() => {
    if (user) {
      const tourDone = localStorage.getItem('tour_completed');
      if (!tourDone) {
        setTourStep(1);
      }
    } else {
      setTourStep(null);
    }
  }, [user]);

  // Load Dashboard Data (Projects, Users, Assigned Tasks)
  const loadDashboardData = useCallback(async () => {
    if (!token) return;
    try {
      const [projData, usersData, assignedData] = await Promise.all([
        projectService.getProjects(),
        userService.getUsers(),
        issueService.getAssignedIssues()
      ]);
      setProjects(projData || []);
      setUsersList(usersData || []);
      setMyAssignedIssues(assignedData || []);

      await loadCoach();
    } catch (err) {
      setCoach({ loading: false });
      showToast('Error loading dashboard: ' + err.message, 'danger');
    }
  }, [token, showToast, loadCoach]);

  // Load Single Project Detail
  const loadProjectDetail = useCallback(async (id) => {
    if (!id) return;
    setBoardLoading(true);
    try {
      const data = await projectService.getProject(id);
      setProjectDetail(data);
    } catch (err) {
      showToast('Error loading project: ' + err.message, 'danger');
    } finally {
      setBoardLoading(false);
    }
  }, [showToast]);

  // Load Notifications
  const loadNotifications = useCallback(async () => {
    if (!token || !user) return;
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.error('Failed to load notifications:', err.message);
    }
  }, [token, user]);

  // Initial load when user authenticated
  useEffect(() => {
    if (token && user) {
      loadDashboardData();
      loadNotifications();
    }
  }, [token, user, loadDashboardData, loadNotifications]);

  // When selected project changes, fetch its details
  useEffect(() => {
    if (selectedProjectId) {
      loadProjectDetail(selectedProjectId);
    }
  }, [selectedProjectId, loadProjectDetail]);

  // WebSockets Setup
  useEffect(() => {
    if (token && user) {
      const socketUrl = window.location.origin;
      const newSocket = io(socketUrl, { path: '/socket.io' });
      setSocket(newSocket);

      newSocket.on(`notification-${user.id}`, (data) => {
        setNotifications(prev => [
          { id: 'notif_' + Date.now(), message: data.message, isRead: 0, createdAt: new Date() },
          ...prev
        ]);
      });

      return () => newSocket.close();
    }
  }, [token, user]);

  // WebSockets Project Room listeners
  useEffect(() => {
    if (socket && selectedProjectId) {
      socket.emit('join-project', selectedProjectId);

      socket.on('board-updated', (data) => {
        if (data.projectId === selectedProjectId) {
          loadProjectDetail(selectedProjectId);
        }
      });

      socket.on('issue-updated', (data) => {
        if (data.projectId === selectedProjectId) {
          loadProjectDetail(selectedProjectId);
        }
      });

      return () => {
        socket.emit('leave-project', selectedProjectId);
        socket.off('board-updated');
        socket.off('issue-updated');
      };
    }
  }, [socket, selectedProjectId, loadProjectDetail]);

  // Notification actions
  const handleMarkAsRead = async (notifId) => {
    try {
      await notificationService.markAsRead(notifId);
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: 1 } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  // Project Handlers
  const handleSelectProject = (projectId) => {
    setSelectedProjectId(projectId);
    setActiveView('board');
  };

  const handleCreateProject = async (projectData) => {
    try {
      await projectService.createProject(projectData);
      showToast('Project created successfully', 'success');
      loadDashboardData();
    } catch (err) {
      showToast('Failed to create project: ' + err.message, 'danger');
      throw err;
    }
  };

  const handleDeleteProject = async (projId, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await projectService.deleteProject(projId);
      showToast('Project deleted successfully', 'info');
      loadDashboardData();
      if (selectedProjectId === projId) {
        setSelectedProjectId(null);
        setProjectDetail(null);
        setActiveView('dashboard');
      }
    } catch (err) {
      showToast('Failed to delete project: ' + err.message, 'danger');
    }
  };

  // Sprint / Phase Handlers
  const handleCreateSprint = async (sprintData) => {
    try {
      await sprintService.createSprint({
        ...sprintData,
        projectId: selectedProjectId
      });
      showToast('Phase created successfully', 'success');
      loadProjectDetail(selectedProjectId);
    } catch (err) {
      showToast('Failed to create phase: ' + err.message, 'danger');
      throw err;
    }
  };

  const handleStartSprint = async (sprintId) => {
    try {
      await sprintService.updateStatus(sprintId, 'ACTIVE');
      showToast('Phase started successfully', 'success');
      loadProjectDetail(selectedProjectId);
    } catch (err) {
      showToast('Failed to start phase: ' + err.message, 'danger');
    }
  };

  const handleCompleteSprint = async (sprintId) => {
    try {
      await sprintService.updateStatus(sprintId, 'COMPLETED');
      confetti({ particleCount: 150, spread: 80 });
      showToast('Phase completed successfully', 'success');
      loadProjectDetail(selectedProjectId);
    } catch (err) {
      showToast('Failed to complete phase: ' + err.message, 'danger');
    }
  };

  // Task / Issue Handlers
  const handleCreateIssue = async (issueData) => {
    try {
      await issueService.createIssue({
        ...issueData,
        projectId: selectedProjectId
      });
      showToast('Task created successfully', 'success');
      loadProjectDetail(selectedProjectId);
    } catch (err) {
      showToast('Failed to create task: ' + err.message, 'danger');
      throw err;
    }
  };

  const handleUpdateIssue = async (issueId, updateData) => {
    const updated = await issueService.updateIssue(issueId, updateData);
    if (selectedIssue && selectedIssue.id === issueId) {
      setSelectedIssue(updated);
    }
    loadProjectDetail(selectedProjectId);
  };

  const handleUpdateStatus = async (issueId, newStatus) => {
    try {
      const updated = await issueService.updateStatus(issueId, newStatus);
      if (selectedIssue && selectedIssue.id === issueId) {
        setSelectedIssue(updated);
      }
      loadProjectDetail(selectedProjectId);
      showToast('Task status updated', 'info');
      if (newStatus === 'DONE') {
        confetti({ particleCount: 50, spread: 60 });
      }
    } catch (err) {
      showToast('Failed to update status: ' + err.message, 'danger');
    }
  };

  const handleDeleteIssue = async (issueId) => {
    try {
      await issueService.deleteIssue(issueId);
      setShowIssueDetailModal(false);
      setSelectedIssue(null);
      showToast('Task deleted successfully', 'info');
      loadProjectDetail(selectedProjectId);
    } catch (err) {
      showToast('Failed to delete task: ' + err.message, 'danger');
    }
  };

  // Move Issue across Kanban columns
  const handleMoveIssue = async (issueId, targetStatus) => {
    const list = projectDetail?.issues || [];
    const targetIssue = list.find(i => i.id === issueId);
    if (!targetIssue || targetIssue.status === targetStatus) return;

    const otherIssuesInTargetCol = list.filter(i => i.status === targetStatus);
    const updatedTargetIssue = { ...targetIssue, status: targetStatus, order: otherIssuesInTargetCol.length };

    const issuesToUpdate = [
      { id: updatedTargetIssue.id, status: updatedTargetIssue.status, order: updatedTargetIssue.order }
    ];

    // Optimistic UI update
    setProjectDetail(prev => ({
      ...prev,
      issues: prev.issues.map(i => i.id === issueId ? { ...i, status: targetStatus, order: otherIssuesInTargetCol.length } : i)
    }));

    try {
      await issueService.reorderIssues(issuesToUpdate);
      loadProjectDetail(selectedProjectId);
      if (targetStatus === 'DONE') {
        confetti({ particleCount: 70, spread: 50 });
      }
    } catch (err) {
      showToast('Failed to move task: ' + err.message, 'danger');
      loadProjectDetail(selectedProjectId);
    }
  };

  // Card-on-card vertical reorder within or between columns
  const handleReorderIssues = async (draggingId, targetCardIssue) => {
    const list = [...(projectDetail?.issues || [])];
    const sourceIndex = list.findIndex(i => i.id === draggingId);
    const targetIndex = list.findIndex(i => i.id === targetCardIssue.id);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const sourceIssue = { ...list[sourceIndex], status: targetCardIssue.status };
    list.splice(sourceIndex, 1);

    const newTargetIndex = list.findIndex(i => i.id === targetCardIssue.id);
    list.splice(newTargetIndex, 0, sourceIssue);

    const columnIssues = list.filter(i => i.status === targetCardIssue.status);
    const updatedIssues = columnIssues.map((issue, idx) => ({
      id: issue.id,
      status: issue.status,
      order: idx
    }));

    // Optimistic UI update
    setProjectDetail(prev => ({
      ...prev,
      issues: prev.issues.map(i => {
        const match = updatedIssues.find(up => up.id === i.id);
        if (match) return { ...i, status: match.status, order: match.order };
        if (i.id === draggingId) return { ...i, status: targetCardIssue.status };
        return i;
      })
    }));

    try {
      await issueService.reorderIssues(updatedIssues);
      showToast('Task reordered', 'success');
      loadProjectDetail(selectedProjectId);
    } catch (err) {
      showToast('Failed to reorder: ' + err.message, 'danger');
      loadProjectDetail(selectedProjectId);
    }
  };

  // Navigation helper
  const handleNavigate = (view) => {
    setActiveView(view);
    if (view === 'dashboard') {
      setSelectedProjectId(null);
    }
  };

  const handleOpenTaskOnDate = (dateString) => {
    setModalDueDate(dateString);
    setShowNewIssueModal(true);
  };

  // Full-screen loading when validating session
  if (authLoading && !user) {
    return <LoadingSpinner fullScreen size={44} message="Connecting to FlowForge..." />;
  }

  // Auth screen if not logged in
  if (!user) {
    return (
      <>
        <AuthPage onLoginSuccess={loadDashboardData} />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        user={user}
        onLogout={logout}
        theme={theme}
        onToggleTheme={toggleTheme}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
      />

      {/* Main View Router */}
      <main className="app-main">
        {activeView === 'dashboard' && (
          <DashboardPage
            projects={projects}
            projectDetail={projectDetail}
            notifications={notifications}
            myAssignedIssues={myAssignedIssues}
            coach={coach}
            onRetryCoach={loadCoach}
            onSelectProject={handleSelectProject}
            onOpenNewProjectModal={() => setShowNewProjModal(true)}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeView === 'board' && (
          <BoardPage
            projectDetail={projectDetail}
            boardLoading={boardLoading}
            onOpenNewSprintModal={() => setShowNewSprintModal(true)}
            onOpenNewIssueModal={() => {
              setModalDueDate('');
              setShowNewIssueModal(true);
            }}
            onSelectIssue={(issue) => {
              setSelectedIssue(issue);
              setShowIssueDetailModal(true);
            }}
            onStartSprint={handleStartSprint}
            onCompleteSprint={handleCompleteSprint}
            onMoveIssue={handleMoveIssue}
            onReorderIssues={handleReorderIssues}
            onCreateTaskOnDate={handleOpenTaskOnDate}
          />
        )}

        {activeView === 'profile' && (
          <ProfilePage onNavigateBack={() => setActiveView('dashboard')} />
        )}
      </main>

      {/* Dialog Modals */}
      <NewProjectModal
        isOpen={showNewProjModal}
        onClose={() => setShowNewProjModal(false)}
        onCreateProject={handleCreateProject}
      />

      <NewSprintModal
        isOpen={showNewSprintModal}
        onClose={() => setShowNewSprintModal(false)}
        onCreateSprint={handleCreateSprint}
      />

      <NewIssueModal
        isOpen={showNewIssueModal}
        onClose={() => {
          setShowNewIssueModal(false);
          setModalDueDate('');
        }}
        onCreateIssue={handleCreateIssue}
        sprints={projectDetail?.sprints || []}
        users={usersList}
        initialDueDate={modalDueDate}
      />

      <IssueDetailModal
        isOpen={showIssueDetailModal}
        onClose={() => {
          setShowIssueDetailModal(false);
          setSelectedIssue(null);
        }}
        issue={selectedIssue}
        sprints={projectDetail?.sprints || []}
        users={usersList}
        onUpdateIssue={handleUpdateIssue}
        onUpdateStatus={handleUpdateStatus}
        onDeleteIssue={handleDeleteIssue}
      />

      {/* Global Notifications & Tour */}
      <ToastContainer />
      <TourTooltip
        step={tourStep}
        onStepChange={setTourStep}
        onClose={() => setTourStep(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}
