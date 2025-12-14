// src/lib/dataAdapter.ts
import { isSupabaseConnected } from './supabaseClient';
import { dataService } from './dataService';

// Create a simple mock service inline
const mockDataService = {
  getTasks: async (projectId?: string) => {
    return {
      data: [],
      error: null
    };
  },
  getProjects: async () => {
    return {
      data: [],
      error: null
    };
  },
  getDashboardStats: async () => {
    return {
      data: {
        totalProjects: 0,
        activeTasks: 0,
        completedTasks: 0,
        overdueTasks: 0
      },
      error: null
    };
  },
  getNotifications: async () => {
    return {
      data: [],
      error: null
    };
  }
};

export const dataAdapter = {
  getTasks: (projectId?: string) => 
    isSupabaseConnected() 
      ? dataService?.getTasks?.(projectId) || mockDataService.getTasks(projectId)
      : mockDataService.getTasks(projectId),

  getProjects: () => 
    isSupabaseConnected()
      ? dataService?.getProjects?.() || mockDataService.getProjects()
      : mockDataService.getProjects(),

  getDashboardStats: (userId: string) =>
    isSupabaseConnected()
      ? dataService?.getDashboardStats?.(userId) || mockDataService.getDashboardStats()
      : mockDataService.getDashboardStats(),

  getNotifications: (userId: string) =>
    isSupabaseConnected()
      ? dataService?.getNotifications?.(userId) || mockDataService.getNotifications()
      : mockDataService.getNotifications()
};