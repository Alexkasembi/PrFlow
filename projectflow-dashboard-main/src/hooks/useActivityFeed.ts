import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

export interface ActivityItem {
    id: string;
    user: {
        name: string;
        avatar?: string;
    };
    action: string;
    target: string;
    timestamp: string;
}

export function useActivityFeed() {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchActivities = async () => {
        try {
            const { data, error } = await supabase
                .from('activity_logs')
                .select(`
          id,
          action,
          created_at,
          details,
          profiles:user_id (
            full_name,
            avatar_url
          ),
          tasks:task_id (
            title
          ),
          projects:project_id (
            name
          )
        `)
                .order('created_at', { ascending: false })
                .limit(10);

            if (error) throw error;

            const formattedActivities: ActivityItem[] = data.map((item: any) => {
                // Fallback for missing relations
                const userName = item.profiles?.full_name || 'Unknown User';
                const userAvatar = item.profiles?.avatar_url;
                const taskTitle = item.tasks?.title;
                const projectTitle = item.projects?.name;
                const target = taskTitle || projectTitle || 'something';

                return {
                    id: item.id,
                    user: {
                        name: userName,
                        avatar: userAvatar,
                    },
                    action: item.action,
                    target: target,
                    timestamp: item.created_at
                        ? formatDistanceToNow(new Date(item.created_at), { addSuffix: true })
                        : 'just now',
                };
            });

            setActivities(formattedActivities);
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();

        const channel = supabase
            .channel('activity-feed')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'activity_logs' },
                (payload) => {
                    // Optimistically update or refetch. 
                    // Payload won't have joined data, so easiest is verify refetch.
                    fetchActivities();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return { activities, loading };
}
