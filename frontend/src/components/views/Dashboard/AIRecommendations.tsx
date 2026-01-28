import React from 'react';

const AIRecommendations: React.FC = () => {
  // Mock data for AI recommendations
  const recommendations = [
    {
      id: '1',
      type: 'task',
      title: 'Add user profile page',
      description: 'AI suggests creating a user profile page for better user experience.',
      priority: 'medium',
      isNew: true,
    },
    {
      id: '2',
      type: 'risk',
      title: 'Backend rate limiting',
      description: 'Consider implementing rate limiting to prevent API abuse.',
      priority: 'high',
    },
    {
      id: '3',
      type: 'sprint',
      title: 'Reduce scope for current sprint',
      description: 'Based on current velocity, consider moving 2 tasks to the next sprint.',
      priority: 'medium',
    },
    {
      id: '4',
      type: 'summary',
      title: 'Last sprint summary',
      description: 'Team completed 85% of planned work with no major blockers.',
      priority: 'low',
    },
  ];

  return (
    <div className="space-y-4">
      {recommendations.map((recommendation) => (
        <div 
          key={recommendation.id} 
          className="p-3 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
        >
          <div className="flex items-start">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  {recommendation.title}
                  {recommendation.isNew && (
                    <span className="ml-2 text-xs font-medium text-blue-600 dark:text-blue-400">New</span>
                  )}
                </h4>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  {recommendation.priority}
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {recommendation.description}
              </p>
            </div>
          </div>
        </div>
      ))}

      <div className="mt-4">
        <button
          type="button"
          className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Generate New Insights
        </button>
      </div>
    </div>
  );
};

export default AIRecommendations; 