import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Header } from '@/components/layout/Header';
import { useTasks } from '@/hooks/useTasks';
import { useProjects } from '@/hooks/useProjects';

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
];

export default function Analytics() {
  const { tasks, loading: tasksLoading } = useTasks();
  const { projects, loading: projectsLoading } = useProjects();

  if (tasksLoading || projectsLoading) {
    return (
      <div className="min-h-screen">
        <Header title="Analytics" subtitle="Track your team's performance and productivity" />
        <div className="p-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  // Calculate real analytics data
  const projectDistribution = projects.map(project => ({
    name: project.name,
    value: project.taskCount
  })).filter(p => p.value > 0);

  const priorityBreakdown = [
    { 
      name: 'High', 
      value: tasks.filter(t => t.priority === 'high').length, 
      color: 'hsl(var(--destructive))' 
    },
    { 
      name: 'Medium', 
      value: tasks.filter(t => t.priority === 'medium').length, 
      color: 'hsl(var(--warning))' 
    },
    { 
      name: 'Low', 
      value: tasks.filter(t => t.priority === 'low').length, 
      color: 'hsl(var(--success))' 
    },
  ].filter(p => p.value > 0);

  const statusBreakdown = [
    { name: 'To Do', tasks: tasks.filter(t => t.status === 'todo').length },
    { name: 'In Progress', tasks: tasks.filter(t => t.status === 'in_progress').length },
    { name: 'Review', tasks: tasks.filter(t => t.status === 'review').length },
    { name: 'Completed', tasks: tasks.filter(t => t.status === 'completed').length },
  ];

  const hasData = tasks.length > 0 || projects.length > 0;

  return (
    <div className="min-h-screen">
      <Header title="Analytics" subtitle="Track your team's performance and productivity" />

      <div className="p-6 space-y-6">
        {!hasData ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-12 text-center"
          >
            <h3 className="text-lg font-medium text-foreground mb-2">No data yet</h3>
            <p className="text-muted-foreground">Create projects and tasks to see analytics</p>
          </motion.div>
        ) : (
          <>
            {/* Top Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Task Status Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="glass-card rounded-xl p-5"
              >
                <h3 className="font-semibold text-foreground mb-4">Task Status Distribution</h3>
                <div className="h-[300px]">
                  {statusBreakdown.some(s => s.tasks > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statusBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                          axisLine={{ stroke: 'hsl(var(--border))' }}
                        />
                        <YAxis
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                          axisLine={{ stroke: 'hsl(var(--border))' }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Bar dataKey="tasks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No tasks yet
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Project Distribution */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="glass-card rounded-xl p-5"
              >
                <h3 className="font-semibold text-foreground mb-4">Project Distribution</h3>
                <div className="h-[300px]">
                  {projectDistribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={projectDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          fill="#8884d8"
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {projectDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Legend
                          formatter={(value) => <span className="text-foreground text-sm">{value}</span>}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No projects with tasks yet
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Priority Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="glass-card rounded-xl p-5"
              >
                <h3 className="font-semibold text-foreground mb-4">Priority Breakdown</h3>
                <div className="h-[300px]">
                  {priorityBreakdown.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={priorityBreakdown}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {priorityBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No tasks with priority yet
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Summary Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="glass-card rounded-xl p-5"
              >
                <h3 className="font-semibold text-foreground mb-4">Summary</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                    <span className="text-muted-foreground">Total Projects</span>
                    <span className="font-semibold text-foreground">{projects.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                    <span className="text-muted-foreground">Total Tasks</span>
                    <span className="font-semibold text-foreground">{tasks.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                    <span className="text-muted-foreground">Completed Tasks</span>
                    <span className="font-semibold text-foreground">
                      {tasks.filter(t => t.status === 'completed').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                    <span className="text-muted-foreground">Completion Rate</span>
                    <span className="font-semibold text-foreground">
                      {tasks.length > 0 
                        ? `${Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100)}%`
                        : '0%'
                      }
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
