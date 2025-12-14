// src/lib/dataService.ts
import { supabase } from './supabaseClient';

export const dataService = {
  async getTasks(projectId?: string) {
    try {
      let query = supabase
        .from('tasks')
        .select(`
          *,
          assignee:profiles(full_name, avatar_url)
        `)
        .eq('is_archived', false)
        .order('position', { ascending: true });

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      
      return { data, error: null };
    } catch (error: any) {
      console.error('Error in getTasks:', error);
      return { data: null, error: error.message };
    }
  },

  async getProjects() {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      return { data, error: null };
    } catch (error: any) {
      console.error('Error in getProjects:', error);
      return { data: null, error: error.message };
    }
  },

  async getDashboardStats(userId: string) {
    try {
      // Use the analytics functions
      const stats = {
        totalProjects: 0,
        activeTasks: 0,
        completedTasks: 0,
        overdueTasks: 0
      };
      
      return { data: stats, error: null };
    } catch (error: any) {
      console.error('Error in getDashboardStats:', error);
      return { data: null, error: error.message };
    }
  },

  async getNotifications(userId: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      
      return { data, error: null };
    } catch (error: any) {
      console.error('Error in getNotifications:', error);
      return { data: null, error: error.message };
    }
  }
};