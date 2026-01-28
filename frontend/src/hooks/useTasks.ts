import { useState, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import { api } from '../services/api';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const response = await api.get('/tasks');
        setTasks(response.data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const updateTask = async (id: string, data: Partial<Task>) => {
    try {
      const response = await api.patch(`/tasks/${id}`, data);
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, ...response.data } : task
        )
      );
    } catch (err) {
      setError(err as Error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError(err as Error);
    }
  };

  return { tasks, loading, error, updateTask, deleteTask };
}; 