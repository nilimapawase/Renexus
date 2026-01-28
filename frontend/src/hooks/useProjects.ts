import { useState, useEffect } from 'react';
import { Project } from '../types';
import { api } from '../services/api';

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const response = await api.get('/projects');
        setProjects(response.data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const updateProject = async (id: string, data: Partial<Project>) => {
    try {
      const response = await api.patch(`/projects/${id}`, data);
      setProjects((prev) =>
        prev.map((project) =>
          project.id === id ? { ...project, ...response.data } : project
        )
      );
    } catch (err) {
      setError(err as Error);
    }
  };

  return { projects, loading, error, updateProject };
}; 