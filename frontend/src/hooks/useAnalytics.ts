import { useState, useEffect } from 'react';
import { TaskMetrics, BurndownData, VelocityData } from '../types';
import { api } from '../services/api';

export const useAnalytics = () => {
  const [taskMetrics, setTaskMetrics] = useState<TaskMetrics>({
    velocity: 0,
    velocityChange: 0,
    velocityTrend: 'neutral',
    completionRate: 0,
    completionRateChange: 0,
    completionRateTrend: 'neutral',
    cycleTime: 0,
    cycleTimeChange: 0,
    cycleTimeTrend: 'neutral',
    teamCapacity: 0,
    teamCapacityChange: 0,
    teamCapacityTrend: 'neutral',
  });
  const [burndownData, setBurndownData] = useState<BurndownData[]>([]);
  const [velocityData, setVelocityData] = useState<VelocityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [metricsResponse, burndownResponse, velocityResponse] = await Promise.all([
          api.get('/analytics/metrics'),
          api.get('/analytics/burndown'),
          api.get('/analytics/velocity'),
        ]);
        setTaskMetrics(metricsResponse.data);
        setBurndownData(burndownResponse.data);
        setVelocityData(velocityResponse.data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return { taskMetrics, burndownData, velocityData, loading, error };
}; 