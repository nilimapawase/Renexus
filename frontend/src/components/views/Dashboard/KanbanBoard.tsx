import React, { useState } from 'react';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

const KanbanBoard: React.FC = () => {
  // Mock data - in a real app, this would come from API
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Create user authentication',
      description: 'Implement JWT auth flow with refresh tokens',
      status: 'done',
      priority: 'high',
    },
    {
      id: '2',
      title: 'Design dashboard layout',
      description: 'Create responsive UI with dark/light mode support',
      status: 'done',
      priority: 'medium',
    },
    {
      id: '3',
      title: 'Implement Kanban board',
      description: 'Create drag and drop functionality for task management',
      status: 'in_progress',
      priority: 'high',
    },
    {
      id: '4',
      title: 'Integrate AI recommendations',
      description: 'Connect to OpenAI API for task suggestions',
      status: 'todo',
      priority: 'medium',
    },
    {
      id: '5',
      title: 'Create data visualization for project metrics',
      description: 'Implement charts for sprint velocity and burndown',
      status: 'todo',
      priority: 'low',
    },
  ]);

  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'in_progress', title: 'In Progress' },
    { id: 'review', title: 'Review' },
    { id: 'done', title: 'Done' },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'medium':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {columns.map((column) => (
        <div key={column.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center justify-between">
            {column.title}
            <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded-full">
              {tasks.filter((task) => task.status === column.id).length}
            </span>
          </h3>
          <div className="space-y-2">
            {tasks
              .filter((task) => task.status === column.id)
              .map((task) => (
                <div
                  key={task.id}
                  className="bg-white dark:bg-gray-800 p-3 rounded shadow-sm border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{task.description}</p>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default KanbanBoard; 