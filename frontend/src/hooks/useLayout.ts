import { useState, useEffect } from 'react';
import { Layout } from 'react-grid-layout';

const defaultLayout: Layout[] = [
  { i: 'projects', x: 0, y: 0, w: 4, h: 3 },
  { i: 'calendar', x: 4, y: 0, w: 8, h: 3 },
  { i: 'tasks', x: 0, y: 3, w: 6, h: 4 },
  { i: 'analytics', x: 6, y: 3, w: 6, h: 4 },
  { i: 'team', x: 0, y: 7, w: 12, h: 4 },
];

export const useLayout = () => {
  const [layout, setLayout] = useState<Layout[]>(() => {
    const savedLayout = localStorage.getItem('dashboardLayout');
    return savedLayout ? JSON.parse(savedLayout) : defaultLayout;
  });

  useEffect(() => {
    localStorage.setItem('dashboardLayout', JSON.stringify(layout));
  }, [layout]);

  const saveLayout = (newLayout: Layout[]) => {
    setLayout(newLayout);
  };

  const resetLayout = () => {
    setLayout(defaultLayout);
  };

  return { layout, saveLayout, resetLayout };
}; 