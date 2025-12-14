import { motion } from 'framer-motion';
import { Bell, Check, CheckCheck, MessageSquare, UserPlus, AlertCircle, Calendar, Sparkles } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

const iconMap: Record<string, any> = {
  mention: MessageSquare,
  task_assigned: Check,
  deadline: AlertCircle,
  team: UserPlus,
  reminder: Calendar,
  welcome: Sparkles,
  project_created: Bell,
  task_created: Check,
};

const iconColors: Record<string, string> = {
  mention: 'bg-primary/10 text-primary',
  task_assigned: 'bg-chart-3/10 text-chart-3',
  deadline: 'bg-warning/10 text-warning',
  team: 'bg-chart-2/10 text-chart-2',
  reminder: 'bg-muted text-muted-foreground',
  welcome: 'bg-primary/10 text-primary',
  project_created: 'bg-chart-2/10 text-chart-2',
  task_created: 'bg-chart-3/10 text-chart-3',
};

export default function Notifications() {
  const { notifications, loading, markAsRead, markAllAsRead } = useNotifications();

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Notifications" subtitle="Stay updated on your projects and tasks" />
        <div className="p-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen">
      <Header title="Notifications" subtitle="Stay updated on your projects and tasks" />

      <div className="p-6">
        {/* Actions Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <p className="text-muted-foreground">
            {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
          </p>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="gap-2" onClick={markAllAsRead}>
              <CheckCheck className="w-4 h-4" />
              Mark all as read
            </Button>
          )}
        </motion.div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-12 text-center"
          >
            <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No notifications yet</h3>
            <p className="text-muted-foreground">You'll see notifications here when there's activity on your projects</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl divide-y divide-border"
          >
            {notifications.map((notification, index) => {
              const Icon = iconMap[notification.type] || Bell;
              const colorClass = iconColors[notification.type] || 'bg-muted text-muted-foreground';

              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => !notification.is_read && markAsRead(notification.id)}
                  className={cn(
                    'flex items-start gap-4 p-4 hover:bg-secondary/30 transition-colors cursor-pointer',
                    !notification.is_read && 'bg-primary/5'
                  )}
                >
                  <div className={cn('p-2 rounded-lg', colorClass)}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className={cn('text-sm', !notification.is_read && 'font-medium text-foreground')}>
                          {notification.title}
                        </p>
                        {notification.message && (
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {notification.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {notification.created_at && formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                    </p>
                  </div>

                  {!notification.is_read && (
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
