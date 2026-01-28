import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useRealTime } from '../../contexts/RealTimeContext';
import { useAI } from '../../contexts/AIContext';

// Import Components
import TaskBoard from './TaskBoard';
import GanttChart from './GanttChart';
import CalendarView from './CalendarView';
import ProjectMetrics from './ProjectMetrics';
import TeamManagement from './TeamManagement';
import AIAssistant from './AIAssistant';
import RiskAssessment from './RiskAssessment';
import TimeTracking from './TimeTracking';
import ReportsAnalytics from './ReportsAnalytics';
import RealTimeCollaboration from './RealTimeCollaboration';

// Types
interface Project {
  id: string;
  name: string;
  description: string;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  startDate: string;
  endDate: string;
  progress: number;
  budget: number;
  team: TeamMember[];
  tasks: Task[];
  sprints: Sprint[];
  risks: Risk[];
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'TESTING' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assigneeId: string;
  estimatedHours: number;
  actualHours: number;
  dueDate: string;
  tags: string[];
  dependencies: string[];
  aiGenerated: boolean;
  aiConfidence?: number;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  skills: string[];
  workload: number;
}

interface Sprint {
  id: string;
  name: string;
  goal: string;
  status: 'PLANNING' | 'ACTIVE' | 'COMPLETED';
  startDate: string;
  endDate: string;
  velocity: number;
  capacity: number;
}

interface Risk {
  id: string;
  title: string;
  description: string;
  probability: number;
  impact: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'IDENTIFIED' | 'MITIGATING' | 'MITIGATED';
}

const ProjectManagement: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const { socket, isConnected } = useRealTime();
  const { generateInsights, suggestTasks, predictRisks } = useAI();
  const isDarkMode = theme === 'dark';

  // State Management
  const [activeView, setActiveView] = useState<'kanban' | 'gantt' | 'calendar' | 'metrics' | 'team' | 'reports'>('kanban');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState<any[]>([]);
  const [realTimeUsers, setRealTimeUsers] = useState<any[]>([]);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  // Real-time collaboration state
  const [activeCollaborators, setActiveCollaborators] = useState<any[]>([]);
  const [liveChanges, setLiveChanges] = useState<any[]>([]);

  // AI-powered features state
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [riskPredictions, setRiskPredictions] = useState<any[]>([]);
  const [performanceInsights, setPerformanceInsights] = useState<any[]>([]);

  // Load projects and initialize real-time connection
  useEffect(() => {
    if (isAuthenticated) {
      loadProjects();
      initializeRealTime();
      loadAIInsights();
    }
  }, [isAuthenticated]);

  // Real-time collaboration setup
  useEffect(() => {
    if (socket && selectedProject) {
      // Join project room
      socket.emit('join-project', selectedProject.id);

      // Listen for real-time updates
      socket.on('project-update', handleProjectUpdate);
      socket.on('task-update', handleTaskUpdate);
      socket.on('user-joined', handleUserJoined);
      socket.on('user-left', handleUserLeft);
      socket.on('live-cursor', handleLiveCursor);

      return () => {
        socket.off('project-update');
        socket.off('task-update');
        socket.off('user-joined');
        socket.off('user-left');
        socket.off('live-cursor');
      };
    }
  }, [socket, selectedProject]);

  // AI insights and predictions
  useEffect(() => {
    if (selectedProject) {
      generateProjectInsights();
      predictProjectRisks();
      suggestOptimizations();
    }
  }, [selectedProject]);

  // Data Loading Functions
  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/projects', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setProjects(data);
      
      if (data.length > 0 && !selectedProject) {
        setSelectedProject(data[0]);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async (projectId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  };

  const loadAIInsights = async () => {
    try {
      const response = await fetch('/api/ai/insights', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setAiInsights(data);
    } catch (error) {
      console.error('Failed to load AI insights:', error);
    }
  };

  // Real-time Functions
  const initializeRealTime = () => {
    if (socket) {
      socket.emit('user-online', { userId: user?.id, projectId: selectedProject?.id });
    }
  };

  const handleProjectUpdate = (update: any) => {
    setProjects(prev => prev.map(p => p.id === update.projectId ? { ...p, ...update.data } : p));
    setLiveChanges(prev => [...prev, { type: 'project', ...update }]);
  };

  const handleTaskUpdate = (update: any) => {
    setTasks(prev => prev.map(t => t.id === update.taskId ? { ...t, ...update.data } : t));
    setLiveChanges(prev => [...prev, { type: 'task', ...update }]);
  };

  const handleUserJoined = (user: any) => {
    setActiveCollaborators(prev => [...prev, user]);
  };

  const handleUserLeft = (userId: string) => {
    setActiveCollaborators(prev => prev.filter(u => u.id !== userId));
  };

  const handleLiveCursor = (cursorData: any) => {
    // Handle live cursor movements for real-time collaboration
    console.log('Live cursor update:', cursorData);
  };

  // AI-Powered Functions
  const generateProjectInsights = async () => {
    if (!selectedProject) return;

    try {
      const insights = await generateInsights(selectedProject.id);
      setPerformanceInsights(insights);
    } catch (error) {
      console.error('Failed to generate insights:', error);
    }
  };

  const predictProjectRisks = async () => {
    if (!selectedProject) return;

    try {
      const risks = await predictRisks(selectedProject.id);
      setRiskPredictions(risks);
    } catch (error) {
      console.error('Failed to predict risks:', error);
    }
  };

  const suggestOptimizations = async () => {
    if (!selectedProject) return;

    try {
      const suggestions = await suggestTasks(selectedProject.id);
      setAiSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to get AI suggestions:', error);
    }
  };

  // Task Management Functions
  const createTask = async (taskData: Partial<Task>) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...taskData,
          projectId: selectedProject?.id,
          createdBy: user?.id
        })
      });

      const newTask = await response.json();
      setTasks(prev => [...prev, newTask]);

      // Emit real-time update
      if (socket) {
        socket.emit('task-created', { task: newTask, projectId: selectedProject?.id });
      }

      return newTask;
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updates)
      });

      const updatedTask = await response.json();
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));

      // Emit real-time update
      if (socket) {
        socket.emit('task-updated', { taskId, updates, projectId: selectedProject?.id });
      }

      return updatedTask;
    } catch (error) {
      console.error('Failed to update task:', error);
      throw error;
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      setTasks(prev => prev.filter(t => t.id !== taskId));

      // Emit real-time update
      if (socket) {
        socket.emit('task-deleted', { taskId, projectId: selectedProject?.id });
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
      throw error;
    }
  };

  // AI-Assisted Task Creation
  const createAITask = async (description: string) => {
    try {
      const response = await fetch('/api/ai/tasks/suggest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          description,
          projectId: selectedProject?.id,
          context: {
            existingTasks: tasks,
            projectGoals: selectedProject?.description
          }
        })
      });

      const aiSuggestion = await response.json();
      
      // Create task with AI suggestions
      const taskData = {
        title: aiSuggestion.title,
        description: aiSuggestion.description,
        priority: aiSuggestion.priority,
        estimatedHours: aiSuggestion.estimatedHours,
        tags: aiSuggestion.tags,
        aiGenerated: true,
        aiConfidence: aiSuggestion.confidence
      };

      return await createTask(taskData);
    } catch (error) {
      console.error('Failed to create AI task:', error);
      throw error;
    }
  };

  // Render Navigation
  const renderNavigation = () => (
    <div className={`flex space-x-1 mb-6 p-1 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
      {[
        { key: 'kanban', label: 'Kanban Board', icon: '📋' },
        { key: 'gantt', label: 'Gantt Chart', icon: '📊' },
        { key: 'calendar', label: 'Calendar', icon: '📅' },
        { key: 'metrics', label: 'Metrics', icon: '📈' },
        { key: 'team', label: 'Team', icon: '👥' },
        { key: 'reports', label: 'Reports', icon: '📑' }
      ].map(({ key, label, icon }) => (
        <button
          key={key}
          onClick={() => setActiveView(key as any)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
            activeView === key
              ? 'bg-blue-600 text-white shadow-md'
              : isDarkMode
              ? 'text-gray-300 hover:bg-gray-700'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          <span>{icon}</span>
          <span className="font-medium">{label}</span>
        </button>
      ))}
    </div>
  );

  // Render Project Selector
  const renderProjectSelector = () => (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center space-x-4">
        <select
          value={selectedProject?.id || ''}
          onChange={(e) => {
            const project = projects.find(p => p.id === e.target.value);
            setSelectedProject(project || null);
            if (project) {
              loadTasks(project.id);
            }
          }}
          className={`px-4 py-2 rounded-lg border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-600 text-white'
              : 'bg-white border-gray-300 text-gray-900'
          } focus:outline-none focus:ring-2 focus:ring-blue-500`}
        >
          {projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>

        {selectedProject && (
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              selectedProject.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
              selectedProject.status === 'PLANNING' ? 'bg-yellow-100 text-yellow-800' :
              selectedProject.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {selectedProject.status}
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              selectedProject.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' :
              selectedProject.priority === 'HIGH' ? 'bg-orange-100 text-orange-800' :
              selectedProject.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {selectedProject.priority} Priority
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {/* Real-time collaboration indicator */}
        {isConnected && (
          <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live ({activeCollaborators.length})</span>
          </div>
        )}

        {/* AI Assistant Toggle */}
        <button
          onClick={() => setShowAIAssistant(!showAIAssistant)}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <span>🤖</span>
          <span>AI Assistant</span>
        </button>
      </div>
    </div>
  );

  // Render Active View
  const renderActiveView = () => {
    if (!selectedProject) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4">📋</div>
            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              No Project Selected
            </h3>
            <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Select a project to start managing tasks
            </p>
          </div>
        </div>
      );
    }

    switch (activeView) {
      case 'kanban':
        return (
          <TaskBoard
            project={selectedProject}
            tasks={tasks}
            onTaskCreate={createTask}
            onTaskUpdate={updateTask}
            onTaskDelete={deleteTask}
            onAITaskCreate={createAITask}
            aiSuggestions={aiSuggestions}
            realTimeUsers={activeCollaborators}
          />
        );

      case 'gantt':
        return (
          <GanttChart
            project={selectedProject}
            tasks={tasks}
            onTaskUpdate={updateTask}
            aiInsights={performanceInsights}
          />
        );

      case 'calendar':
        return (
          <CalendarView
            project={selectedProject}
            tasks={tasks}
            onTaskUpdate={updateTask}
            meetings={[]} // TODO: Load meetings
          />
        );

      case 'metrics':
        return (
          <ProjectMetrics
            project={selectedProject}
            tasks={tasks}
            aiInsights={performanceInsights}
            riskPredictions={riskPredictions}
          />
        );

      case 'team':
        return (
          <TeamManagement
            project={selectedProject}
            team={selectedProject.team}
            tasks={tasks}
            aiSuggestions={aiSuggestions}
          />
        );

      case 'reports':
        return (
          <ReportsAnalytics
            project={selectedProject}
            tasks={tasks}
            aiInsights={performanceInsights}
            timeEntries={[]} // TODO: Load time entries
          />
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Project Management
          </h1>
          <p className={`mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            AI-powered project management with real-time collaboration
          </p>
        </div>

        {/* Project Selector */}
        {renderProjectSelector()}

        {/* Navigation */}
        {renderNavigation()}

        {/* Main Content */}
        <div className="relative">
          {renderActiveView()}
        </div>

        {/* AI Assistant */}
        {showAIAssistant && (
          <AIAssistant
            project={selectedProject}
            tasks={tasks}
            onClose={() => setShowAIAssistant(false)}
            onTaskCreate={createAITask}
            insights={aiInsights}
          />
        )}

        {/* Real-time Collaboration */}
        <RealTimeCollaboration
          activeUsers={activeCollaborators}
          liveChanges={liveChanges}
          isConnected={isConnected}
        />

        {/* Risk Assessment */}
        {riskPredictions.length > 0 && (
          <RiskAssessment
            risks={riskPredictions}
            project={selectedProject}
            onRiskUpdate={() => predictProjectRisks()}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectManagement; 