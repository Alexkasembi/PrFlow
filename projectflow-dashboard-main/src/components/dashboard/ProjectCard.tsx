import { motion } from 'framer-motion';
import { MoreHorizontal, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { Project } from '@/data/mockData';

interface ProjectCardProps {
  project: Project;
  delay?: number;
}

export function ProjectCard({ project, delay = 0 }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card-hover rounded-xl p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${project.color}20` }}
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: project.color }}
            />
          </div>
          <div>
            <h3 className="font-medium text-foreground">{project.name}</h3>
            <p className="text-xs text-muted-foreground">{project.taskCount} tasks</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="w-8 h-8">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </div>

      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
        {project.description}
      </p>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-foreground">{project.progress}%</span>
        </div>
        <Progress value={project.progress} className="h-2" />
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
        <div className="flex -space-x-2">
          {project.members.slice(0, 3).map((member) => (
            <Avatar key={member.id} className="w-7 h-7 border-2 border-card">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback className="text-xs">{member.name.charAt(0)}</AvatarFallback>
            </Avatar>
          ))}
          {project.members.length > 3 && (
            <div className="w-7 h-7 rounded-full bg-muted border-2 border-card flex items-center justify-center">
              <span className="text-xs text-muted-foreground">+{project.members.length - 3}</span>
            </div>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          Due {new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
      </div>
    </motion.div>
  );
}
