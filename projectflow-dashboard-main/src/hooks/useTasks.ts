import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export interface TaskWithDetails extends Tables<'tasks'> {
  project?: {
    name: string;
    color: string | null;
  } | null;
  assigneeProfile?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export function useTasks(projectId?: string) {
  const [tasks, setTasks] = useState<TaskWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    let query = supabase
      .from('tasks')
      .select(`
        *,
        project:projects(name, color)
      `)
      .eq('is_archived', false)
      .order('position', { ascending: true });

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching tasks:', error);
      setLoading(false);
      return;
    }

    // Fetch assignee profiles separately
    const tasksWithAssignees = await Promise.all(
      (data || []).map(async (task) => {
        let assigneeProfile = null;
        if (task.assignee_id) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', task.assignee_id)
            .maybeSingle();
          assigneeProfile = profile;
        }
        return { ...task, assigneeProfile };
      })
    );

    setTasks(tasksWithAssignees);
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('tasks-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks'
        },
        () => {
          fetchTasks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId]);

  const updateTaskStatus = async (taskId: string, status: string, position?: number) => {
    const { error } = await supabase
      .from('tasks')
      .update({ 
        status, 
        position: position ?? 0,
        updated_at: new Date().toISOString()
      })
      .eq('id', taskId);

    if (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  };

  return {
    tasks,
    loading,
    refetch: fetchTasks,
    updateTaskStatus
  };
}
