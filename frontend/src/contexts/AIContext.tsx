import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface AIInsight {
  id: string;
  type: 'performance' | 'risk' | 'optimization' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  data: any;
  createdAt: string;
}

interface TaskSuggestion {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedHours: number;
  tags: string[];
  confidence: number;
  reasoning: string;
}

interface RiskPrediction {
  id: string;
  title: string;
  description: string;
  probability: number;
  impact: 'low' | 'medium' | 'high' | 'critical';
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  mitigation: string;
  confidence: number;
}

interface AIContextType {
  // State
  isAIEnabled: boolean;
  aiCreditsUsed: number;
  aiCreditsLimit: number;
  insights: AIInsight[];
  suggestions: TaskSuggestion[];
  riskPredictions: RiskPrediction[];
  loading: boolean;

  // AI Chat
  chatHistory: any[];
  sendMessage: (message: string, context?: any) => Promise<string>;
  clearChatHistory: () => void;

  // Task AI
  generateTaskSuggestions: (projectId: string, context?: any) => Promise<TaskSuggestion[]>;
  suggestTasks: (projectId: string) => Promise<TaskSuggestion[]>;
  optimizeTaskPriority: (tasks: any[]) => Promise<any[]>;
  suggestAssignment: (taskId: string, projectId: string) => Promise<any>;

  // Project AI
  generateInsights: (projectId: string) => Promise<AIInsight[]>;
  predictRisks: (projectId: string) => Promise<RiskPrediction[]>;
  analyzePerformance: (projectId: string) => Promise<any>;
  forecastCompletion: (projectId: string) => Promise<any>;

  // Team AI
  optimizeTeamAllocation: (projectId: string) => Promise<any>;
  suggestSkillDevelopment: (userId: string) => Promise<any>;
  predictBurnout: (teamId: string) => Promise<any>;

  // Meeting AI
  transcribeMeeting: (audioData: Blob) => Promise<string>;
  generateMeetingSummary: (transcript: string) => Promise<any>;
  extractActionItems: (transcript: string) => Promise<any[]>;

  // Utilities
  refreshAIData: () => Promise<void>;
  toggleAI: () => void;
}

const AIContext = createContext<AIContextType | undefined>(undefined);

interface AIProviderProps {
  children: ReactNode;
}

export const AIProvider: React.FC<AIProviderProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  // State
  const [isAIEnabled, setIsAIEnabled] = useState(true);
  const [aiCreditsUsed, setAiCreditsUsed] = useState(0);
  const [aiCreditsLimit, setAiCreditsLimit] = useState(1000);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [suggestions, setSuggestions] = useState<TaskSuggestion[]>([]);
  const [riskPredictions, setRiskPredictions] = useState<RiskPrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  // Initialize AI context
  useEffect(() => {
    if (isAuthenticated && user) {
      loadAISettings();
      loadAIData();
    }
  }, [isAuthenticated, user]);

  // Load AI settings and credits
  const loadAISettings = async () => {
    try {
      const response = await fetch('/api/ai/settings', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      
      setAiCreditsUsed(data.creditsUsed || 0);
      setAiCreditsLimit(data.creditsLimit || 1000);
      setIsAIEnabled(data.enabled !== false);
    } catch (error) {
      console.error('Failed to load AI settings:', error);
    }
  };

  // Load AI data
  const loadAIData = async () => {
    try {
      setLoading(true);
      
      // Load insights, suggestions, and predictions in parallel
      const [insightsRes, suggestionsRes, risksRes] = await Promise.all([
        fetch('/api/ai/insights', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/ai/suggestions', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }),
        fetch('/api/ai/risks', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
      ]);

      const [insightsData, suggestionsData, risksData] = await Promise.all([
        insightsRes.json(),
        suggestionsRes.json(),
        risksRes.json()
      ]);

      setInsights(insightsData);
      setSuggestions(suggestionsData);
      setRiskPredictions(risksData);
    } catch (error) {
      console.error('Failed to load AI data:', error);
    } finally {
      setLoading(false);
    }
  };

  // AI Chat Functions
  const sendMessage = async (message: string, context?: any): Promise<string> => {
    if (!isAIEnabled) throw new Error('AI is disabled');

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ message, context, userId: user?.id })
      });

      const data = await response.json();
      
      // Update chat history
      setChatHistory(prev => [
        ...prev,
        { type: 'user', message, timestamp: new Date().toISOString() },
        { type: 'ai', message: data.message, timestamp: new Date().toISOString() }
      ]);

      // Update credits
      setAiCreditsUsed(prev => prev + (data.tokensUsed || 1));

      return data.message;
    } catch (error) {
      console.error('AI chat error:', error);
      throw error;
    }
  };

  const clearChatHistory = () => {
    setChatHistory([]);
  };

  // Task AI Functions
  const generateTaskSuggestions = async (projectId: string, context?: any): Promise<TaskSuggestion[]> => {
    if (!isAIEnabled) return [];

    try {
      const response = await fetch('/api/ai/tasks/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ projectId, context })
      });

      const data = await response.json();
      setSuggestions(prev => [...prev, ...data]);
      return data;
    } catch (error) {
      console.error('Failed to generate task suggestions:', error);
      return [];
    }
  };

  const suggestTasks = async (projectId: string): Promise<TaskSuggestion[]> => {
    return generateTaskSuggestions(projectId);
  };

  const optimizeTaskPriority = async (tasks: any[]): Promise<any[]> => {
    if (!isAIEnabled) return tasks;

    try {
      const response = await fetch('/api/ai/tasks/optimize-priority', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ tasks })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to optimize task priority:', error);
      return tasks;
    }
  };

  const suggestAssignment = async (taskId: string, projectId: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/tasks/suggest-assignment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ taskId, projectId })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to suggest assignment:', error);
      return null;
    }
  };

  // Project AI Functions
  const generateInsights = async (projectId: string): Promise<AIInsight[]> => {
    if (!isAIEnabled) return [];

    try {
      const response = await fetch('/api/ai/insights/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ projectId })
      });

      const data = await response.json();
      setInsights(prev => [...prev, ...data]);
      return data;
    } catch (error) {
      console.error('Failed to generate insights:', error);
      return [];
    }
  };

  const predictRisks = async (projectId: string): Promise<RiskPrediction[]> => {
    if (!isAIEnabled) return [];

    try {
      const response = await fetch('/api/ai/risks/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ projectId })
      });

      const data = await response.json();
      setRiskPredictions(prev => [...prev, ...data]);
      return data;
    } catch (error) {
      console.error('Failed to predict risks:', error);
      return [];
    }
  };

  const analyzePerformance = async (projectId: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/performance/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ projectId })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to analyze performance:', error);
      return null;
    }
  };

  const forecastCompletion = async (projectId: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/forecast/completion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ projectId })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to forecast completion:', error);
      return null;
    }
  };

  // Team AI Functions
  const optimizeTeamAllocation = async (projectId: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/team/optimize-allocation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ projectId })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to optimize team allocation:', error);
      return null;
    }
  };

  const suggestSkillDevelopment = async (userId: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/team/skill-development', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ userId })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to suggest skill development:', error);
      return null;
    }
  };

  const predictBurnout = async (teamId: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/team/predict-burnout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ teamId })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to predict burnout:', error);
      return null;
    }
  };

  // Meeting AI Functions
  const transcribeMeeting = async (audioData: Blob): Promise<string> => {
    if (!isAIEnabled) throw new Error('AI is disabled');

    try {
      const formData = new FormData();
      formData.append('audio', audioData);

      const response = await fetch('/api/ai/meeting/transcribe', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await response.json();
      return data.transcript;
    } catch (error) {
      console.error('Failed to transcribe meeting:', error);
      throw error;
    }
  };

  const generateMeetingSummary = async (transcript: string): Promise<any> => {
    if (!isAIEnabled) return null;

    try {
      const response = await fetch('/api/ai/meeting/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ transcript })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to generate meeting summary:', error);
      return null;
    }
  };

  const extractActionItems = async (transcript: string): Promise<any[]> => {
    if (!isAIEnabled) return [];

    try {
      const response = await fetch('/api/ai/meeting/action-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ transcript })
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to extract action items:', error);
      return [];
    }
  };

  // Utility Functions
  const refreshAIData = async (): Promise<void> => {
    await loadAIData();
  };

  const toggleAI = () => {
    setIsAIEnabled(prev => !prev);
  };

  const contextValue: AIContextType = {
    // State
    isAIEnabled,
    aiCreditsUsed,
    aiCreditsLimit,
    insights,
    suggestions,
    riskPredictions,
    loading,

    // AI Chat
    chatHistory,
    sendMessage,
    clearChatHistory,

    // Task AI
    generateTaskSuggestions,
    suggestTasks,
    optimizeTaskPriority,
    suggestAssignment,

    // Project AI
    generateInsights,
    predictRisks,
    analyzePerformance,
    forecastCompletion,

    // Team AI
    optimizeTeamAllocation,
    suggestSkillDevelopment,
    predictBurnout,

    // Meeting AI
    transcribeMeeting,
    generateMeetingSummary,
    extractActionItems,

    // Utilities
    refreshAIData,
    toggleAI
  };

  return (
    <AIContext.Provider value={contextValue}>
      {children}
    </AIContext.Provider>
  );
};

export const useAI = (): AIContextType => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
}; 