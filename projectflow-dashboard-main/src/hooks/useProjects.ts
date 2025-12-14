import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export interface ProjectWithStats extends Tables<'projects'> {
  taskCount: number;
  completedTasks: number;
  progress: number;
}

export function useProjects() {
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    const { data: projectsData, error } = await supabase
      .from('projects')
      .select('*')
      .eq('is_archived', false)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching projects:', error);
      setLoading(false);
      return;
    }

    // Get task counts for each project
    const projectsWithStats = await Promise.all(
      (projectsData || []).map(async (project) => {
        const { count: totalCount } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', project.id)
          .eq('is_archived', false);

        const { count: completedCount } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', project.id)
          .eq('status', 'completed')
          .eq('is_archived', false);

        const taskCount = totalCount || 0;
        const completedTasks = completedCount || 0;
        const progress = taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0;

        return {
          ...project,
          taskCount,
          completedTasks,
          progress
        };
      })
    );

    setProjects(projectsWithStats);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('projects-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects'
        },
        () => {
          fetchProjects();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks'
        },
        () => {
          fetchProjects();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    projects,
    loading,
    refetch: fetchProjects
  };
}
