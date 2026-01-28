import React from 'react';
import { Card, Progress, Badge, Tooltip } from '../../common';
import { useProjects } from '../../../hooks/useProjects';
import { ProjectStatus, ProjectHealth } from '../../../types';

interface ProjectCardProps {
  id: string;
  name: string;
  status: ProjectStatus;
  health: ProjectHealth;
  progress: number;
  team: string;
  deadline: Date;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  name,
  status,
  health,
  progress,
  team,
  deadline,
}) => {
  const getHealthColor = (health: ProjectHealth) => {
    switch (health) {
      case 'good':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'critical':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Card className="p-4 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold">{name}</h3>
        <Badge color={getHealthColor(health)} />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Team: {team}</span>
          <span>Due: {deadline.toLocaleDateString()}</span>
        </div>
        <Progress value={progress} max={100} />
        <div className="flex justify-between text-sm">
          <span>{progress}% Complete</span>
          <span className="capitalize">{status}</span>
        </div>
      </div>
    </Card>
  );
};

const ProjectOverview: React.FC = () => {
  const { projects, loading, error } = useProjects();

  if (loading) return <div>Loading projects...</div>;
  if (error) return <div>Error loading projects</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} {...project} />
      ))}
    </div>
  );
};

export default ProjectOverview; 