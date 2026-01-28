export type Theme = 'light' | 'dark';

export type ProjectStatus = 'not_started' | 'in_progress' | 'completed';
export type ProjectHealth = 'good' | 'warning' | 'critical';

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  health: ProjectHealth;
  progress: number;
  team: string;
  deadline: Date;
}

export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: string;
  startDate: Date;
  dueDate: Date;
  index: number;
  subtasks?: Task[];
}

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
  tasks: number;
  timeLogged: number;
  status: 'online' | 'offline' | 'away';
}

export interface WorkloadData {
  member: string;
  day: string;
  value: number;
}

export interface TaskMetrics {
  velocity: number;
  velocityChange: number;
  velocityTrend: 'up' | 'down' | 'neutral';
  completionRate: number;
  completionRateChange: number;
  completionRateTrend: 'up' | 'down' | 'neutral';
  cycleTime: number;
  cycleTimeChange: number;
  cycleTimeTrend: 'up' | 'down' | 'neutral';
  teamCapacity: number;
  teamCapacityChange: number;
  teamCapacityTrend: 'up' | 'down' | 'neutral';
}

export interface BurndownData {
  date: string;
  remaining: number;
  ideal: number;
}

export interface VelocityData {
  sprint: string;
  completed: number;
  planned: number;
} 