import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { useAnalytics } from '../../../hooks/useAnalytics';
import { Card } from '../../common';

interface MetricCardProps {
  title: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, trend }) => {
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-500';
      case 'down':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <Card className="p-4">
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <div className="mt-2 flex items-baseline">
        <p className="text-2xl font-semibold">{value}</p>
        <span className={`ml-2 text-sm ${getTrendColor(trend)}`}>
          {change > 0 ? '+' : ''}{change}%
        </span>
      </div>
    </Card>
  );
};

const AnalyticsPanel: React.FC = () => {
  const {
    velocityData,
    burndownData,
    taskMetrics,
    loading,
    error,
  } = useAnalytics();

  if (loading) return <div>Loading analytics...</div>;
  if (error) return <div>Error loading analytics</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Sprint Velocity"
          value={taskMetrics.velocity}
          change={taskMetrics.velocityChange}
          trend={taskMetrics.velocityTrend}
        />
        <MetricCard
          title="Task Completion Rate"
          value={taskMetrics.completionRate}
          change={taskMetrics.completionRateChange}
          trend={taskMetrics.completionRateTrend}
        />
        <MetricCard
          title="Average Cycle Time"
          value={taskMetrics.cycleTime}
          change={taskMetrics.cycleTimeChange}
          trend={taskMetrics.cycleTimeTrend}
        />
        <MetricCard
          title="Team Capacity"
          value={taskMetrics.teamCapacity}
          change={taskMetrics.teamCapacityChange}
          trend={taskMetrics.teamCapacityTrend}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Sprint Burndown</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={burndownData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="remaining"
                  stroke="#8884d8"
                  name="Remaining Work"
                />
                <Line
                  type="monotone"
                  dataKey="ideal"
                  stroke="#82ca9d"
                  name="Ideal Burndown"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Team Velocity</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={velocityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sprint" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#8884d8" name="Completed Points" />
                <Bar dataKey="planned" fill="#82ca9d" name="Planned Points" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPanel; 