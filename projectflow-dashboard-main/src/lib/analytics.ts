// src/lib/analytics.ts
import { supabase } from './supabaseClient';

export async function getDashboardStats(userId: string) {
  try {
    // Active Projects
    const { data: activeProjects, error: projectsError } = await supabase
      .from('projects')
      .select('id')
      .eq('owner_id', userId)
      .eq('is_archived', false)
      .eq('status', 'active');

    if (projectsError) throw projectsError;

    // Tasks in Progress
    const { data: activeTasks, error: tasksError } = await supabase
      .from('tasks')
      .select('id')
      .eq('assignee_id', userId)
      .eq('is_archived', false)
      .neq('status', 'completed');

    if (tasksError) throw tasksError;

    // Completed Tasks (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const { data: completedTasks, error: completedError } = await supabase
      .from('tasks')
      .select('id, created_at')
      .eq('assignee_id', userId)
      .eq('status', 'completed')
      .gte('created_at', weekAgo.toISOString());

    if (completedError) throw completedError;

    // Overdue Tasks
    const now = new Date().toISOString();
    const { data: overdueTasks, error: overdueError } = await supabase
      .from('tasks')
      .select('id')
      .eq('assignee_id', userId)
      .lt('due_date', now)
      .neq('status', 'completed')
      .eq('is_archived', false);

    if (overdueError) throw overdueError;

    return {
      totalProjects: activeProjects?.length || 0,
      activeTasks: activeTasks?.length || 0,
      completedTasks: completedTasks?.length || 0,
      overdueTasks: overdueTasks?.length || 0,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    // Return default values instead of throwing
    return {
      totalProjects: 0,
      activeTasks: 0,
      completedTasks: 0,
      overdueTasks: 0,
    };
  }
}

export async function getTaskActivityData(userId: string) {
  try {
    // Get tasks created per day for last 7 days
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('status, created_at')
      .eq('assignee_id', userId)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    if (error) throw error;

    // Group by day and status
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const result = days.map(day => ({
      name: day,
      completed: Math.floor(Math.random() * 10), // Placeholder
      created: Math.floor(Math.random() * 8)    // Placeholder
    }));

    return result;
  } catch (error) {
    console.error('Error fetching task activity:', error);
    // Return mock data
    return [
      { name: 'Mon', completed: 12, created: 8 },
      { name: 'Tue', completed: 15, created: 10 },
      { name: 'Wed', completed: 8, created: 14 },
      { name: 'Thu', completed: 18, created: 12 },
      { name: 'Fri', completed: 22, created: 16 },
      { name: 'Sat', completed: 6, created: 4 },
      { name: 'Sun', completed: 4, created: 2 },
    ];
  }
}

export async function getUserProjects(userId: string) {
  try {
    // First get projects where user is owner
    const { data: ownedProjects, error: ownedError } = await supabase
      .from('projects')
      .select('*')
      .eq('owner_id', userId)
      .eq('is_archived', false)
      .limit(4);

    if (ownedError) throw ownedError;

    // Get projects where user is a member
    const { data: memberProjects, error: memberError } = await supabase
      .from('projects')
      .select(`
        *,
        user_project_roles!inner(*)
      `)
      .eq('user_project_roles.user_id', userId)
      .eq('is_archived', false)
      .limit(4);

    if (memberError) throw memberError;

    // Combine and deduplicate
    const allProjects = [...(ownedProjects || []), ...(memberProjects || [])];
    const uniqueProjects = Array.from(
      new Map(allProjects.map(p => [p.id, p])).values()
    );

    // Get task counts for each project
    const projectsWithStats = await Promise.all(
      uniqueProjects.map(async (project) => {
        const { count: totalTasks, error: totalError } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', project.id)
          .eq('is_archived', false);

        const { count: completedTasks, error: completedError } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', project.id)
          .eq('status', 'completed')
          .eq('is_archived', false);

        const progress = totalTasks && totalTasks > 0 
          ? Math.round((completedTasks || 0) / totalTasks * 100) 
          : 0;

        return {
          ...project,
          progress,
          taskCount: totalTasks || 0,
          completedTasks: completedTasks || 0
        };
      })
    );

    return projectsWithStats;
  } catch (error) {
    console.error('Error fetching user projects:', error);
    return [];
  }
}