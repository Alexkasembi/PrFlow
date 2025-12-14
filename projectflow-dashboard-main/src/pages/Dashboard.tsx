import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  FolderKanban,
  CheckSquare,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { TaskChart } from '@/components/dashboard/TaskChart';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useProjects } from '@/hooks/useProjects';

export default function Dashboard() {
  const { stats, loading: statsLoading } = useDashboardStats();
  const { projects, loading: projectsLoading } = useProjects();
  const navigate = useNavigate();

  if (statsLoading || projectsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header title="Dashboard" subtitle="Welcome back! Here's what's happening." />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Projects"
            value={stats.totalProjects}
            change={stats.totalProjects > 0 ? `${stats.totalProjects} total` : 'Create your first project'}
            changeType="positive"
            icon={FolderKanban}
            delay={0}
          />
          <StatCard
            title="Tasks in Progress"
            value={stats.activeTasks}
            change={stats.activeTasks > 0 ? 'Active tasks' : 'No active tasks'}
            changeType="neutral"
            icon={CheckSquare}
            delay={0.1}
          />
          <StatCard
            title="Completed Tasks"
            value={stats.completedTasks}
            change={stats.completedTasks > 0 ? 'Great progress!' : 'Complete your first task'}
            changeType="positive"
            icon={TrendingUp}
            delay={0.2}
          />
          <StatCard
            title="Overdue Tasks"
            value={stats.overdueTasks}
            change={stats.overdueTasks > 0 ? 'Needs attention' : 'All on track!'}
            changeType={stats.overdueTasks > 0 ? 'negative' : 'positive'}
            icon={AlertCircle}
            iconColor={stats.overdueTasks > 0 ? 'text-destructive' : undefined}
            delay={0.3}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TaskChart />
          </div>
          <div className="lg:col-span-1">
            <ActivityFeed />
          </div>
        </div>

        {/* Projects Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Active Projects</h2>
            <motion.button
              onClick={() => navigate('/projects')}
              className="text-sm text-primary hover:underline"
              whileHover={{ x: 3 }}
            >
              View all →
            </motion.button>
          </div>
          {projects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-xl p-8 text-center"
            >
              <FolderKanban className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No projects yet</h3>
              <p className="text-muted-foreground mb-4">Create your first project to get started</p>
              <button
                onClick={() => navigate('/projects')}
                className="text-primary hover:underline"
              >
                Go to Projects →
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {projects.slice(0, 4).map((project, index) => (
                <ProjectCard key={project.id} project={project} delay={index * 0.1} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
