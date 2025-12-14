// src/lib/taskService.ts
import { supabase } from './supabaseClient';
import { getCurrentUser } from './supabaseClient';

export const taskService = {
  async createTask(taskData: {
    project_id: string;
    title: string;
    description?: string;
    assignee_id?: string;
    due_date?: string;
    priority?: 'low' | 'medium' | 'high';
  }) {
    try {
      // Get current user for reporter_id
      const user = await getCurrentUser();
      
      // First, get the max position for tasks in this project/status
      const { data: maxPositionData } = await supabase
        .from('tasks')
        .select('position')
        .eq('project_id', taskData.project_id)
        .eq('status', 'todo')
        .order('position', { ascending: false })
        .limit(1)
        .single();

      const position = (maxPositionData?.position || 0) + 1;

      // Create the task
      const { data: task, error } = await supabase
        .from('tasks')
        .insert([{
          project_id: taskData.project_id,
          title: taskData.title,
          description: taskData.description || '',
          assignee_id: taskData.assignee_id || null,
          reporter_id: user?.id || null,
          due_date: taskData.due_date || null,
          priority: taskData.priority || 'medium',
          status: 'todo',
          position: position
        }])
        .select(`
          *,
          assignee:profiles(full_name, avatar_url),
          project:projects(name, color)
        `)
        .single();

      if (error) throw error;

      // Create activity log
      if (user) {
        await supabase.from('activity_logs').insert([{
          project_id: taskData.project_id,
          task_id: task.id,
          user_id: user.id,
          action: 'task.created',
          details: { title: taskData.title }
        }]);
      }

      // Create notification if task is assigned to someone
      if (taskData.assignee_id && taskData.assignee_id !== user?.id) {
        await supabase.from('notifications').insert([{
          user_id: taskData.assignee_id,
          actor_id: user?.id,
          project_id: taskData.project_id,
          task_id: task.id,
          type: 'task_assigned',
          title: 'New Task Assigned',
          message: `You were assigned "${taskData.title}"`,
          is_read: false
        }]);
      }

      return { data: task, error: null };
    } catch (error: any) {
      console.error('Error creating task:', error);
      return { data: null, error: error.message };
    }
  },

  async updateTask(taskId: string, updates: {
    status?: string;
    position?: number;
    assignee_id?: string;
    title?: string;
    description?: string;
    priority?: string;
    due_date?: string;
  }) {
    try {
      const user = await getCurrentUser();
      
      const { data: task, error } = await supabase
        .from('tasks')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', taskId)
        .select()
        .single();

      if (error) throw error;

      // Create activity log
      if (user) {
        await supabase.from('activity_logs').insert([{
          project_id: task.project_id,
          task_id: task.id,
          user_id: user.id,
          action: 'task.updated',
          details: updates
        }]);
      }

      return { data: task, error: null };
    } catch (error: any) {
      console.error('Error updating task:', error);
      return { data: null, error: error.message };
    }
  },

  async deleteTask(taskId: string) {
    try {
      const user = await getCurrentUser();
      
      // Soft delete by archiving
      const { data: task, error } = await supabase
        .from('tasks')
        .update({ is_archived: true, updated_at: new Date().toISOString() })
        .eq('id', taskId)
        .select()
        .single();

      if (error) throw error;

      // Create activity log
      if (user) {
        await supabase.from('activity_logs').insert([{
          project_id: task.project_id,
          task_id: task.id,
          user_id: user.id,
          action: 'task.deleted',
          details: { title: task.title }
        }]);
      }

      return { data: task, error: null };
    } catch (error: any) {
      console.error('Error deleting task:', error);
      return { data: null, error: error.message };
    }
  }
};