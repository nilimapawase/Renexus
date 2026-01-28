import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import axios from 'axios';

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  members: number;
}

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  projectId: string;
}

interface DashboardData {
  projects: number;
  tasks: number;
  completedTasks: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [data, setData] = React.useState<DashboardData>({
    projects: 0,
    tasks: 0,
    completedTasks: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/auth/login');
          return;
        }

        const response = await axios.get('http://localhost:5000/api/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(response.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router]);

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [projectsRes, tasksRes] = await Promise.all([
          axios.get<Project[]>('http://localhost:5000/api/projects', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get<Task[]>('http://localhost:5000/api/tasks', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setProjects(projectsRes.data);
        setTasks(tasksRes.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      }
    };

    fetchData();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <button
              onClick={() => router.push('/projects/new')}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              New Project
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Projects Section */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Your Projects</h2>
                {projects.length === 0 ? (
                  <p className="text-gray-500">No projects yet. Create your first project!</p>
                ) : (
                  <div className="space-y-4">
                    {projects.map((project: Project) => (
                      <div
                        key={project.id}
                        className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                        onClick={() => router.push(`/projects/${project.id}`)}
                      >
                        <h3 className="text-lg font-medium text-gray-900">{project.name}</h3>
                        <p className="mt-1 text-sm text-gray-500">{project.description}</p>
                        <div className="mt-2 flex items-center text-sm text-gray-500">
                          <span className="mr-4">Status: {project.status}</span>
                          <span>Members: {project.members}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Tasks Section */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Tasks</h2>
                {tasks.length === 0 ? (
                  <p className="text-gray-500">No tasks yet. Create tasks in your projects!</p>
                ) : (
                  <div className="space-y-4">
                    {tasks.map((task: Task) => (
                      <div
                        key={task.id}
                        className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                        onClick={() => router.push(`/tasks/${task.id}`)}
                      >
                        <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
                        <div className="mt-2 flex items-center text-sm text-gray-500">
                          <span className="mr-4">Status: {task.status}</span>
                          <span>Priority: {task.priority}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 