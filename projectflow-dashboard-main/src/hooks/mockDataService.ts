// src/lib/mockDataService.ts
import { users, projects, tasks, analyticsData } from '@/data/mockData';

export const mockDataService = {
  getTasks: async (projectId?: string) => {
    const filteredTasks = projectId 
      ? tasks.filter(t => t.projectId === projectId)
      : tasks;
    
    return {
      data: filteredTasks.map(task => ({
        ...task,
        assignee: task.assignee,
        project: projects.find(p => p.id === task.projectId)
      })),
      error: null
    };
  },

  getProjects: async () => ({
    data: projects.map(project => ({
      ...project,
      tasks: [{ count: project.taskCount }],
      completed_tasks: [{ count: project.completedTasks }]
    })),
    error: null
  }),

  getDashboardStats: async () => ({
    data: {
      totalProjects: projects.length,
      activeTasks: tasks.filter(t => t.status !== 'completed').length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      overdueTasks: tasks.filter(t => 
        new Date(t.dueDate) < new Date() && t.status !== 'completed'
      ).length
    },
    error: null
  }),

  getNotifications: async () => ({
    data: [
      {
        id: '1',
        user_id: '1',
        actor_id: '2',
        type: 'mention',
        title: 'Sarah Chen mentioned you',
        message: 'in "Design homepage mockups" task',
        is_read: false,
        created_at: new Date().toISOString()
      }
      // Add more mock notifications
    ],
    error: null
  })
};