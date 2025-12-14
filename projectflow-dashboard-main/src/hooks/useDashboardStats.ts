import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DashboardStats {
  totalProjects: number;
  activeTasks: number;
  completedTasks: number;
  overdueTasks: number;
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeTasks: 0,
    completedTasks: 0,
    overdueTasks: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      // Get total projects
      const { count: projectsCount } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('is_archived', false);

      // Get active tasks (todo + in_progress + review)
      const { count: activeCount } = await supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('is_archived', false)
        .in('status', ['todo', 'in_progress', 'review']);

      // Get completed tasks
      const { count: completedCount } = await supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('is_archived', false)
        .eq('status', 'completed');

      // Get overdue tasks
      const today = new Date().toISOString().split('T')[0];
      const { count: overdueCount } = await supabase
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('is_archived', false)
        .neq('status', 'completed')
        .lt('due_date', today);

      setStats({
        totalProjects: projectsCount || 0,
        activeTasks: activeCount || 0,
        completedTasks: completedCount || 0,
        overdueTasks: overdueCount || 0
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('dashboard-stats')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects' },
        () => fetchStats()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => fetchStats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { stats, loading, refetch: fetchStats };
}
