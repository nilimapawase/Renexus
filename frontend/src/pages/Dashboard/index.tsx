import React, { useState } from 'react';
import { Responsive, WidthProvider, Layout, Layouts } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ProjectOverview from '../../components/dashboards/ProjectOverview';
import CalendarView from '../../components/dashboards/CalendarView';
import TaskManagement from '../../components/dashboards/TaskManagement';
import AnalyticsPanel from '../../components/dashboards/AnalyticsPanel';
import TeamActivity from '../../components/dashboards/TeamActivity';
import { useTheme } from '../../hooks/useTheme';
import { useLayout } from '../../hooks/useLayout';

const ResponsiveGridLayout = WidthProvider(Responsive);

const Dashboard: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { layout, saveLayout } = useLayout();
  const [isDragging, setIsDragging] = useState(false);

  const handleLayoutChange = (currentLayout: Layout[], allLayouts: Layouts) => {
    // Save the current layout for the current breakpoint
    saveLayout(currentLayout);
  };

  // Create a Layouts object from the current layout
  const layouts: Layouts = {
    lg: layout,
    md: layout,
    sm: layout,
    xs: layout,
    xxs: layout
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
          >
            {theme === 'dark' ? '🌞' : '🌙'}
          </button>
        </div>

        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 6, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={100}
          onLayoutChange={handleLayoutChange}
          isDraggable
          isResizable
          draggableHandle=".drag-handle"
        >
          <div key="projects" className="h-full">
            <ProjectOverview />
          </div>

          <div key="calendar" className="h-full">
            <CalendarView />
          </div>

          <div key="tasks" className="h-full">
            <TaskManagement />
          </div>

          <div key="analytics" className="h-full">
            <AnalyticsPanel />
          </div>

          <div key="team" className="h-full">
            <TeamActivity />
          </div>
        </ResponsiveGridLayout>
      </div>
    </div>
  );
};

export default Dashboard; 