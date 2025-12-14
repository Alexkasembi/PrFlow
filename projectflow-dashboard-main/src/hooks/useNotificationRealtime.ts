// src/hooks/useNotificationRealtime.ts
import { useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export function useNotificationRealtime(
  userId: string,
  onNewNotification?: (notification: any) => void,
  onNotificationRead?: (notification: any) => void
) {
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`notifications:user=${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Notification real-time event:', payload);
          
          if (payload.eventType === 'INSERT') {
            onNewNotification?.(payload.new);
          } else if (payload.eventType === 'UPDATE') {
            onNotificationRead?.(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, onNewNotification, onNotificationRead]);
}