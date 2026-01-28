import { useState, useEffect } from 'react';
import { TeamMember, WorkloadData } from '../types';
import { api } from '../services/api';

export const useTeamActivity = () => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [workloadData, setWorkloadData] = useState<WorkloadData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchTeamData = async () => {
      try {
        setLoading(true);
        const [membersResponse, workloadResponse] = await Promise.all([
          api.get('/team/members'),
          api.get('/team/workload'),
        ]);
        setTeamMembers(membersResponse.data);
        setWorkloadData(workloadResponse.data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeamData();
  }, []);

  return { teamMembers, workloadData, loading, error };
}; 