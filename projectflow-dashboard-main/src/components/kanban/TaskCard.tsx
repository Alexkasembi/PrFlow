import { Calendar, MessageSquare, Paperclip } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Task as RealtimeTask } from '@/hooks/useTaskRealtime';
import type { Task as MockTask } from '@/data/mockData';

// Union type to support both mock and realtime tasks
type TaskType = RealtimeTask | MockTask;

interface TaskCardProps {
  task: TaskType;
  isDragging?: boolean;
}

// Type guard to check if it's a mock task
function isMockTask(task: TaskType): task is MockTask {
  return 'projectId' in task && 'tags' in task && 'assignee' in task && typeof (task as MockTask).assignee === 'object' && 'name' in (task as MockTask).assignee;
}

export function TaskCard({ task, isDragging }: TaskCardProps) {
  const priorityStyles = {
    high: 'priority-high',
    medium: 'priority-medium',
    low: 'priority-low',
  };

  // Normalize task data
  const dueDate = isMockTask(task) ? task.dueDate : task.due_date;
  const tags = isMockTask(task) ? task.tags : [];
  const assigneeName = isMockTask(task) 
    ? task.assignee.name 
    : task.assignee?.full_name || 'Unassigned';
  const assigneeAvatar = isMockTask(task)
    ? task.assignee.avatar
    : task.assignee?.avatar_url || '';

  return (
    <div
      className={cn(
        'kanban-card',
        isDragging && 'shadow-lg ring-2 ring-primary/30 rotate-2'
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h4 className="font-medium text-foreground text-sm leading-tight">
          {task.title}
        </h4>
        <Badge
          variant="outline"
          className={cn('status-badge text-[10px] border', priorityStyles[task.priority])}
        >
          {task.priority}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
        {task.description}
      </p>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="text-[10px] px-2 py-0.5 bg-secondary/50"
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-3 text-muted-foreground">
          {dueDate && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span className="text-xs">
                {new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            <span className="text-xs">3</span>
          </div>
          <div className="flex items-center gap-1">
            <Paperclip className="w-3 h-3" />
            <span className="text-xs">2</span>
          </div>
        </div>
        <Avatar className="w-6 h-6">
          <AvatarImage src={assigneeAvatar} alt={assigneeName} />
          <AvatarFallback className="text-[10px]">{assigneeName.charAt(0)}</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
