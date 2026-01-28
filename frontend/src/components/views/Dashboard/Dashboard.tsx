import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';
import KanbanBoard from './KanbanBoard';
import ProjectMetrics from './ProjectMetrics';
import AIRecommendations from './AIRecommendations';
import { MoonIcon, SunIcon } from './Icons';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';

  // Enhanced state for AI features
  const [metrics] = useState({
    activeProjects: { count: 2, change: '+12%', color: 'text-blue-600' },
    teamMembers: { count: 8, change: '+3%', color: 'text-purple-600' },
    openTasks: { count: 4, change: '-8%', color: 'text-green-600' },
    openBugs: { count: 3, change: '-15%', color: 'text-red-600' }
  });

  // AI Features State
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiInsights, setAiInsights] = useState([
    {
      id: 1,
      type: 'prediction',
      title: 'Project Delivery Forecast',
      content: 'Based on current velocity, Project Alpha will complete 2 days ahead of schedule.',
      confidence: 87,
      priority: 'high',
      icon: '🎯'
    },
    {
      id: 2,
      type: 'recommendation',
      title: 'Resource Optimization',
      content: 'Consider reassigning 1 developer from Team B to Team A to balance workload.',
      confidence: 92,
      priority: 'medium',
      icon: '👥'
    },
    {
      id: 3,
      type: 'alert',
      title: 'Risk Detection',
      content: 'Task dependencies in Project Beta may cause delays. Review critical path.',
      confidence: 78,
      priority: 'high',
      icon: '⚠️'
    }
  ]);

  const [aiChat, setAiChat] = useState([
    { id: 1, type: 'ai', message: 'Hello! I\'m your AI assistant. How can I help you manage your projects today?' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const [aiSuggestions] = useState([
    'Analyze project performance',
    'Predict upcoming bottlenecks',
    'Optimize team allocation',
    'Generate status report',
    'Smart task prioritization',
    'Risk assessment analysis'
  ]);

  const [smartNotifications] = useState([
    {
      id: 1,
      type: 'ai_insight',
      title: 'Smart Deadline Alert',
      message: 'AI detected potential delay in Mobile App project. Recommended action: Add 1 developer.',
      time: '2 min ago',
      priority: 'high'
    },
    {
      id: 2,
      type: 'productivity',
      title: 'Productivity Boost',
      message: 'Your team is 23% more productive this week! Keep up the great momentum.',
      time: '1 hour ago',
      priority: 'medium'
    },
    {
      id: 3,
      type: 'prediction',
      title: 'Capacity Planning',
      message: 'AI suggests blocking calendar time for code reviews next week based on patterns.',
      time: '3 hours ago',
      priority: 'low'
    }
  ]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/signin');
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const handleAIChat = () => {
    if (chatInput.trim()) {
      const userMessage = { id: Date.now(), type: 'user', message: chatInput };
      setAiChat(prev => [...prev, userMessage]);
      
      // Simulate AI response
      setTimeout(() => {
        const aiResponse = { 
          id: Date.now() + 1, 
          type: 'ai', 
          message: generateAIResponse(chatInput) 
        };
        setAiChat(prev => [...prev, aiResponse]);
      }, 1000);
      
      setChatInput('');
    }
  };

  const generateAIResponse = (input: string) => {
    const responses = [
      'Based on your project data, I recommend focusing on the critical path tasks to maintain your timeline.',
      'I\'ve analyzed your team\'s performance and suggest a 15-minute daily standup to improve communication.',
      'Your current sprint velocity is excellent! I predict you\'ll complete this iteration 2 days early.',
      'I noticed some task dependencies that might cause bottlenecks. Would you like me to suggest alternatives?',
      'Your team\'s productivity has increased by 18% this month. The Agile methodology is working well!',
      'I can help optimize your resource allocation. Shall I generate a recommendation report?'
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Enhanced Sidebar with AI Features */}
      <div className={`w-64 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
        {/* Logo */}
        <div className="p-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <div>
              <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Renexus AI
              </h1>
              <p className="text-xs text-purple-500">Intelligent PM</p>
            </div>
          </div>
        </div>

        {/* AI Status Indicator */}
        <div className="px-4 mb-4">
          <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-green-50'} p-3 rounded-lg border ${isDarkMode ? 'border-gray-600' : 'border-green-200'}`}>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className={`text-xs font-medium ${isDarkMode ? 'text-green-400' : 'text-green-700'}`}>
                AI Assistant Online
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Ready to help optimize your workflow</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-8">
          <div className="px-4 space-y-2">
            <a href="#" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center px-4 py-3 rounded-lg">
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
              </svg>
              AI Dashboard
              <span className="ml-auto">🤖</span>
            </a>
            
            <a href="#" className={`${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'} flex items-center px-4 py-3 rounded-lg transition-colors`}>
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2v1a1 1 0 00-1 1v6a1 1 0 001 1v1a2 2 0 01-2-2V5zM15 5a2 2 0 00-2-2v1a1 1 0 011 1v6a1 1 0 01-1 1v1a2 2 0 002-2V5z" clipRule="evenodd"/>
              </svg>
              Smart Projects
              <span className="ml-auto bg-blue-500 text-white text-xs px-2 py-1 rounded-full">AI</span>
            </a>

            <a href="#" className={`${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'} flex items-center px-4 py-3 rounded-lg transition-colors`}>
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
              </svg>
              AI Task Manager
              <span className="ml-auto bg-purple-500 text-white text-xs px-2 py-1 rounded-full">3</span>
            </a>

            <a href="#" className={`${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'} flex items-center px-4 py-3 rounded-lg transition-colors`}>
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/>
              </svg>
              Team Analytics
              <span className="ml-auto">📊</span>
            </a>

            <a href="#" className={`${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'} flex items-center px-4 py-3 rounded-lg transition-colors`}>
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/>
              </svg>
              Predictive Analytics
              <span className="ml-auto">🔮</span>
            </a>
          </div>

          {/* Enhanced AI Assistant Button */}
          <div className="mt-8 px-4">
            <button 
              onClick={() => setShowAIChat(!showAIChat)}
              className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white p-4 rounded-lg flex items-center hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <div className="animate-pulse mr-3">🧠</div>
              <div className="text-left">
                <div className="font-medium">AI Copilot</div>
                <div className="text-xs opacity-80">Neural assistance active</div>
              </div>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Enhanced Header with AI Features */}
        <header className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                AI-Powered Dashboard
              </h1>
              <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-xs">
                <span className="animate-pulse">⚡</span>
                <span>Neural Mode Active</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* AI-Powered Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ask AI anything about your projects..."
                  className={`w-96 pl-10 pr-4 py-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                />
                <div className="absolute left-3 top-2.5">🤖</div>
              </div>

              {/* Smart Notifications */}
              <div className="relative">
                <button className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/20 text-purple-600 relative">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
                  </svg>
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                </button>
              </div>

              {/* User Profile */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {user?.name || 'John Smith'}
                  </div>
                  <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    AI-Enhanced Manager
                  </div>
                </div>
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'J'}
                  </span>
                </div>
              </div>

              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
              >
                {isDarkMode ? '🌞' : '🌙'}
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 space-y-6 overflow-hidden">
          {/* AI Insights Banner */}
          <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 text-white p-4 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="text-2xl animate-bounce">🧠</div>
                <div>
                  <h3 className="font-bold text-lg">AI-Powered Insights</h3>
                  <p className="text-sm opacity-90">Your intelligent project management assistant is analyzing data in real-time</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <div className="text-sm font-medium">Confidence Score</div>
                  <div className="text-2xl font-bold">94%</div>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                  <div className="text-2xl">⚡</div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Metrics Cards with AI Predictions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Active Projects with AI Prediction */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full -translate-y-4 translate-x-4"></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Active Projects
                  </p>
                  <p className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {metrics.activeProjects.count}
                  </p>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-green-600">
                      {metrics.activeProjects.change} from last month
                    </p>
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 px-2 py-1 rounded">AI Optimized</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <div className="text-xl">🎯</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-purple-600 font-medium">🔮 AI Prediction: +1 project next month</div>
            </div>

            {/* Team Members with AI Analytics */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full -translate-y-4 translate-x-4"></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Team Members
                  </p>
                  <p className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {metrics.teamMembers.count}
                  </p>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-green-600">
                      {metrics.teamMembers.change} new this month
                    </p>
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/20 text-purple-600 px-2 py-1 rounded">97% Happy</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <div className="text-xl">👥</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-purple-600 font-medium">🧠 AI Insight: Team productivity up 23%</div>
            </div>

            {/* Open Tasks with Smart Prioritization */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-green-500/10 to-teal-500/10 rounded-full -translate-y-4 translate-x-4"></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Smart Tasks
                  </p>
                  <p className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {metrics.openTasks.count}
                  </p>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-green-600">
                      {metrics.openTasks.change} this week
                    </p>
                    <span className="text-xs bg-green-100 dark:bg-green-900/20 text-green-600 px-2 py-1 rounded">Auto-Sorted</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <div className="text-xl">✅</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-purple-600 font-medium">🤖 AI sorted by priority & deadline</div>
            </div>

            {/* AI Risk Detection */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-full -translate-y-4 translate-x-4"></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    AI Risk Score
                  </p>
                  <p className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Low
                  </p>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-green-600">
                      -25% risk this week
                    </p>
                    <span className="text-xs bg-green-100 dark:bg-green-900/20 text-green-600 px-2 py-1 rounded">Safe Zone</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <div className="text-xl">🛡️</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-purple-600 font-medium">🔍 AI monitors 50+ risk factors</div>
            </div>
          </div>

          {/* AI Quick Actions with Smart Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <button className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center transform hover:scale-105">
              <div className="text-xl mr-3">🚀</div>
              <div className="text-left">
                <div className="font-medium">Smart Project</div>
                <div className="text-xs opacity-80">AI-guided setup</div>
              </div>
            </button>

            <button className="p-4 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center transform hover:scale-105">
              <div className="text-xl mr-3">🧠</div>
              <div className="text-left">
                <div className="font-medium">AI Meeting</div>
                <div className="text-xs opacity-80">Smart agenda</div>
              </div>
            </button>

            <button className="p-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center transform hover:scale-105">
              <div className="text-xl mr-3">📊</div>
              <div className="text-left">
                <div className="font-medium">Auto Report</div>
                <div className="text-xs opacity-80">AI-generated</div>
              </div>
            </button>

            <button className="p-4 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center transform hover:scale-105">
              <div className="text-xl mr-3">⚡</div>
              <div className="text-left">
                <div className="font-medium">Quick Optimize</div>
                <div className="text-xs opacity-80">1-click fix</div>
              </div>
            </button>

            <button className="p-4 bg-gradient-to-r from-teal-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center transform hover:scale-105">
              <div className="text-xl mr-3">🔮</div>
              <div className="text-left">
                <div className="font-medium">Predict Future</div>
                <div className="text-xs opacity-80">6-month forecast</div>
              </div>
            </button>

            <button className="p-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center transform hover:scale-105">
              <div className="text-xl mr-3">🎯</div>
              <div className="text-left">
                <div className="font-medium">Smart Goals</div>
                <div className="text-xs opacity-80">AI objectives</div>
              </div>
            </button>
          </div>

          {/* AI Insights and Notifications Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* AI Insights Panel */}
            <div className={`lg:col-span-2 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} flex items-center`}>
                  <span className="mr-2">🧠</span>
                  AI Insights & Predictions
                </h3>
                <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-sm hover:shadow-lg transition-all">
                  Generate New Insights
                </button>
              </div>
              
              <div className="space-y-4">
                {aiInsights.map((insight) => (
                  <div key={insight.id} className={`p-4 rounded-lg border-l-4 ${
                    insight.priority === 'high' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' :
                    insight.priority === 'medium' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' :
                    'border-green-500 bg-green-50 dark:bg-green-900/10'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-lg">{insight.icon}</span>
                          <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {insight.title}
                          </h4>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            insight.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                            insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                            'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                          }`}>
                            {insight.priority}
                          </span>
                        </div>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-2`}>
                          {insight.content}
                        </p>
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1">
                            <span className="text-xs text-gray-500">Confidence:</span>
                            <div className="w-20 h-2 bg-gray-200 rounded-full">
                              <div 
                                className="h-2 bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-500"
                                style={{ width: `${insight.confidence}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{insight.confidence}%</span>
                          </div>
                        </div>
                      </div>
                      <button className="ml-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Notifications */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-6 flex items-center`}>
                <span className="mr-2">🔔</span>
                Smart Notifications
              </h3>
              
              <div className="space-y-4">
                {smartNotifications.map((notification) => (
                  <div key={notification.id} className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} hover:shadow-md transition-all cursor-pointer`}>
                    <div className="flex items-start space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                        notification.type === 'ai_insight' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/20' :
                        notification.type === 'productivity' ? 'bg-green-100 text-green-600 dark:bg-green-900/20' :
                        'bg-blue-100 text-blue-600 dark:bg-blue-900/20'
                      }`}>
                        {notification.type === 'ai_insight' ? '🧠' :
                         notification.type === 'productivity' ? '📈' : '🔮'}
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {notification.title}
                        </h4>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mt-1`}>
                          {notification.message}
                        </p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Quick Suggestions */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4 flex items-center`}>
              <span className="mr-2">💡</span>
              AI Quick Suggestions
            </h3>
            <div className="flex flex-wrap gap-2">
              {aiSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full text-sm hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* AI Chat Assistant */}
      {showAIChat && (
        <div className="fixed bottom-4 right-4 w-96 h-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col z-50">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="text-xl">🤖</div>
                <div>
                  <h3 className="font-medium">AI Copilot</h3>
                  <p className="text-xs opacity-80">Neural assistant ready</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAIChat(false)}
                className="text-white hover:bg-white/20 p-1 rounded"
              >
                ✕
              </button>
            </div>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {aiChat.map((message) => (
              <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs p-3 rounded-lg ${
                  message.type === 'user' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                }`}>
                  <p className="text-sm">{message.message}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask your AI assistant..."
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                onKeyPress={(e) => e.key === 'Enter' && handleAIChat()}
              />
              <button
                onClick={handleAIChat}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
              >
                🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 