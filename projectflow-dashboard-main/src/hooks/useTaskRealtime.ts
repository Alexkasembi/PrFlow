// src/hooks/useTaskRealtime.ts
import { useEffect } from 'react';
import { supabase, isSupabaseConnected } from '@/lib/supabaseClient';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

// Define a proper Task type
export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  assignee_id: string | null;
  reporter_id: string | null;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  position: number;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  assignee?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

interface UseTaskRealtimeProps {
  projectId?: string;
  onInsert?: (task: Task) => void;
  onUpdate?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  enabled?: boolean;
}

export function useTaskRealtime({
  projectId,
  onInsert,
  onUpdate,
  onDelete,
  enabled = true
}: UseTaskRealtimeProps) {
  useEffect(() => {
    // Skip if not connected or not enabled
    if (!isSupabaseConnected() || !enabled || !supabase) {
      console.log('Skipping real-time: not connected or not enabled');
      return;
    }

    const channelName = projectId 
      ? `tasks:project=${projectId}`
      : 'tasks:all';

    console.log(`Setting up real-time subscription: ${channelName}`);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: projectId ? `project_id=eq.${projectId}` : undefined
        },
        (payload: RealtimePostgresChangesPayload<Task>) => {
          console.log('Task real-time event:', payload.eventType, payload);
          
          if (payload.eventType === 'INSERT') {
            onInsert?.(payload.new as Task);
          } else if (payload.eventType === 'UPDATE') {
            onUpdate?.(payload.new as Task);
          } else if (payload.eventType === 'DELETE') {
            onDelete?.(payload.old as Task);
          }
        }
      )
      .subscribe((status) => {
        console.log(`Task subscription ${channelName}:`, status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Real-time subscription active');
        }
      });

    return () => {
      console.log(`Cleaning up subscription: ${channelName}`);
      if (supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [projectId, onInsert, onUpdate, onDelete, enabled]);
}