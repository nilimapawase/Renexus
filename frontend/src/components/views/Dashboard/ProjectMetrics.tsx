import React from 'react';

const ProjectMetrics: React.FC = () => {
  // Mock data - in a real app, this would come from API
  const projectData = {
    sprintProgress: 65,
    tasksCompleted: 24,
    totalTasks: 42,
    velocity: 18,
    burndownStatus: 'ahead', // ahead, on-track, behind
    teamMembers: 5,
    daysRemaining: 8,
    predictedDelivery: 'On Time',
    riskLevel: 'Low',
  };

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* Sprint Progress */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Sprint Progress</h3>
          <div className="mt-2 relative pt-1">
            <div className="overflow-hidden h-2 text-xs flex rounded bg-blue-200 dark:bg-blue-800">
              <div
                style={{ width: `${projectData.sprintProgress}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"
              ></div>
            </div>
            <div className="text-right">
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                {projectData.sprintProgress}%
              </span>
            </div>
          </div>
        </div>

        {/* Tasks Completed */}
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-800 dark:text-green-300">Tasks</h3>
          <p className="mt-2 text-2xl font-semibold text-green-700 dark:text-green-300">
            {projectData.tasksCompleted}/{projectData.totalTasks}
          </p>
          <p className="text-xs text-green-600 dark:text-green-400">
            {Math.round((projectData.tasksCompleted / projectData.totalTasks) * 100)}% Complete
          </p>
        </div>

        {/* Velocity */}
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-purple-800 dark:text-purple-300">Velocity</h3>
          <p className="mt-2 text-2xl font-semibold text-purple-700 dark:text-purple-300">
            {projectData.velocity}
          </p>
          <p className="text-xs text-purple-600 dark:text-purple-400">Points per sprint</p>
        </div>

        {/* Delivery Status */}
        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-amber-800 dark:text-amber-300">Delivery</h3>
          <p className="mt-2 text-2xl font-semibold text-amber-700 dark:text-amber-300">
            {projectData.predictedDelivery}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400">
            {projectData.daysRemaining} days remaining
          </p>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <h3 className="font-medium text-gray-900 dark:text-white mb-4">AI Risk Analysis</h3>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-32">Overall Risk:</span>
            <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full ${
              projectData.riskLevel === 'Low' 
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                : projectData.riskLevel === 'Medium'
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            }`}>
              {projectData.riskLevel}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Based on current velocity and task completion rate, this project has a low risk of delay. 
            The team is performing well and maintaining a consistent pace.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AI Recommendations:</h4>
          <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>Consider starting the next sprint planning to maintain momentum</li>
            <li>Review the 2 high-priority tasks in the backlog</li>
            <li>Current team capacity is optimal for the remaining workload</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProjectMetrics; 