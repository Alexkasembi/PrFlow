import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export interface ActivityWithUser extends Tables<'activity_logs'> {
  userProfile?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export function useActivityLogs(limit = 10) {
  const [activities, setActivities] = useState<ActivityWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching activities:', error);
      setLoading(false);
      return;
    }

    // Fetch user profiles separately
    const activitiesWithUsers = await Promise.all(
      (data || []).map(async (activity) => {
        let userProfile = null;
        if (activity.user_id) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', activity.user_id)
            .maybeSingle();
          userProfile = profile;
        }
        return { ...activity, userProfile };
      })
    );

    setActivities(activitiesWithUsers);
    setLoading(false);
  };

  useEffect(() => {
    fetchActivities();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('activity-logs')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activity_logs'
        },
        () => {
          fetchActivities();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [limit]);

  return { activities, loading, refetch: fetchActivities };
}
