import React from 'react';
import { useTeamActivity } from '../../../hooks/useTeamActivity';
import { Card, Avatar, Badge } from '../../common';
import { HeatMap } from './HeatMap';
import type { TeamMember } from '../../../types';

interface TeamMemberProps {
  name: string;
  avatar: string;
  role: string;
  tasks: number;
  timeLogged: number;
  status: 'online' | 'offline' | 'away';
}

const TeamMember: React.FC<TeamMemberProps> = ({
  name,
  avatar,
  role,
  tasks,
  timeLogged,
  status,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Avatar src={avatar} alt={name} size="lg" />
          <span
            className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white ${getStatusColor(
              status
            )}`}
          />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{name}</h3>
          <p className="text-sm text-gray-600">{role}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">{tasks} Tasks</p>
          <p className="text-sm text-gray-600">{timeLogged}h Logged</p>
        </div>
      </div>
    </Card>
  );
};

const TeamActivity: React.FC = () => {
  const { teamMembers, workloadData, loading, error } = useTeamActivity();

  if (loading) return <div>Loading team activity...</div>;
  if (error) return <div>Error loading team activity</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMembers.map((member: TeamMember) => (
          <TeamMember key={member.id} {...member} />
        ))}
      </div>

      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Workload Distribution</h3>
        <div className="h-[400px]">
          <HeatMap data={workloadData} />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Task Distribution</h3>
          <div className="space-y-2">
            {teamMembers.map((member: TeamMember) => (
              <div key={member.id} className="flex items-center justify-between">
                <span className="text-sm">{member.name}</span>
                <Badge color="blue">{member.tasks} Tasks</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">Time Logged</h3>
          <div className="space-y-2">
            {teamMembers.map((member: TeamMember) => (
              <div key={member.id} className="flex items-center justify-between">
                <span className="text-sm">{member.name}</span>
                <Badge color="green">{member.timeLogged}h</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeamActivity; 