export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'admin' | 'project_manager' | 'team_member';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  priority: 'high' | 'medium' | 'low';
  assignee: User;
  projectId: string;
  dueDate: string;
  tags: string[];
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  progress: number;
  taskCount: number;
  completedTasks: number;
  members: User[];
  dueDate: string;
  status: 'active' | 'on_hold' | 'completed';
}

export interface Activity {
  id: string;
  user: User;
  action: string;
  target: string;
  timestamp: string;
}

export const users: User[] = [
  { id: '1', name: 'Alex Morgan', email: 'alex@projectflow.io', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', role: 'admin' },
  { id: '2', name: 'Sarah Chen', email: 'sarah@projectflow.io', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah', role: 'project_manager' },
  { id: '3', name: 'James Wilson', email: 'james@projectflow.io', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James', role: 'team_member' },
  { id: '4', name: 'Emma Davis', email: 'emma@projectflow.io', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma', role: 'team_member' },
  { id: '5', name: 'Michael Brown', email: 'michael@projectflow.io', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael', role: 'team_member' },
];

export const currentUser = users[0];

export const projects: Project[] = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Complete overhaul of the company website with modern design',
    color: '#00b8d4',
    progress: 68,
    taskCount: 24,
    completedTasks: 16,
    members: [users[0], users[1], users[2]],
    dueDate: '2024-02-15',
    status: 'active',
  },
  {
    id: '2',
    name: 'Mobile App v2.0',
    description: 'New features and performance improvements for mobile app',
    color: '#7c3aed',
    progress: 45,
    taskCount: 32,
    completedTasks: 14,
    members: [users[1], users[3], users[4]],
    dueDate: '2024-03-01',
    status: 'active',
  },
  {
    id: '3',
    name: 'API Integration',
    description: 'Third-party API integrations for payment and analytics',
    color: '#10b981',
    progress: 82,
    taskCount: 18,
    completedTasks: 15,
    members: [users[0], users[2]],
    dueDate: '2024-01-30',
    status: 'active',
  },
  {
    id: '4',
    name: 'Security Audit',
    description: 'Comprehensive security review and vulnerability assessment',
    color: '#f59e0b',
    progress: 30,
    taskCount: 12,
    completedTasks: 4,
    members: [users[0], users[4]],
    dueDate: '2024-02-28',
    status: 'on_hold',
  },
];

export const tasks: Task[] = [
  {
    id: '1',
    title: 'Design homepage mockups',
    description: 'Create high-fidelity mockups for the new homepage layout',
    status: 'completed',
    priority: 'high',
    assignee: users[1],
    projectId: '1',
    dueDate: '2024-01-20',
    tags: ['design', 'ui'],
    createdAt: '2024-01-10',
  },
  {
    id: '2',
    title: 'Implement authentication flow',
    description: 'Build secure login and registration with OAuth support',
    status: 'in_progress',
    priority: 'high',
    assignee: users[0],
    projectId: '1',
    dueDate: '2024-01-25',
    tags: ['backend', 'security'],
    createdAt: '2024-01-12',
  },
  {
    id: '3',
    title: 'Setup CI/CD pipeline',
    description: 'Configure automated testing and deployment workflows',
    status: 'review',
    priority: 'medium',
    assignee: users[2],
    projectId: '1',
    dueDate: '2024-01-28',
    tags: ['devops'],
    createdAt: '2024-01-14',
  },
  {
    id: '4',
    title: 'Write API documentation',
    description: 'Document all REST endpoints with examples',
    status: 'todo',
    priority: 'medium',
    assignee: users[3],
    projectId: '3',
    dueDate: '2024-01-30',
    tags: ['docs'],
    createdAt: '2024-01-15',
  },
  {
    id: '5',
    title: 'Performance optimization',
    description: 'Optimize database queries and implement caching',
    status: 'todo',
    priority: 'high',
    assignee: users[4],
    projectId: '2',
    dueDate: '2024-02-05',
    tags: ['backend', 'performance'],
    createdAt: '2024-01-16',
  },
  {
    id: '6',
    title: 'Mobile responsive design',
    description: 'Ensure all pages work well on mobile devices',
    status: 'in_progress',
    priority: 'medium',
    assignee: users[1],
    projectId: '1',
    dueDate: '2024-02-01',
    tags: ['design', 'mobile'],
    createdAt: '2024-01-17',
  },
  {
    id: '7',
    title: 'Unit test coverage',
    description: 'Increase test coverage to 80% for core modules',
    status: 'todo',
    priority: 'low',
    assignee: users[2],
    projectId: '2',
    dueDate: '2024-02-10',
    tags: ['testing'],
    createdAt: '2024-01-18',
  },
  {
    id: '8',
    title: 'User feedback integration',
    description: 'Implement feedback widget and analytics tracking',
    status: 'review',
    priority: 'low',
    assignee: users[3],
    projectId: '2',
    dueDate: '2024-02-08',
    tags: ['feature', 'analytics'],
    createdAt: '2024-01-19',
  },
];

export const activities: Activity[] = [
  { id: '1', user: users[0], action: 'completed task', target: 'Design homepage mockups', timestamp: '2 min ago' },
  { id: '2', user: users[1], action: 'commented on', target: 'Implement authentication flow', timestamp: '15 min ago' },
  { id: '3', user: users[2], action: 'moved task to Review', target: 'Setup CI/CD pipeline', timestamp: '1 hour ago' },
  { id: '4', user: users[3], action: 'created task', target: 'Write API documentation', timestamp: '2 hours ago' },
  { id: '5', user: users[4], action: 'joined project', target: 'Mobile App v2.0', timestamp: '3 hours ago' },
  { id: '6', user: users[0], action: 'updated deadline for', target: 'Security Audit', timestamp: '5 hours ago' },
];

export const stats = {
  totalProjects: 4,
  activeTasks: 24,
  completedTasks: 49,
  teamMembers: 5,
  overdueTasks: 3,
  upcomingDeadlines: 7,
};

export const analyticsData = {
  taskCompletion: [
    { name: 'Mon', completed: 12, created: 8 },
    { name: 'Tue', completed: 15, created: 10 },
    { name: 'Wed', completed: 8, created: 14 },
    { name: 'Thu', completed: 18, created: 12 },
    { name: 'Fri', completed: 22, created: 16 },
    { name: 'Sat', completed: 6, created: 4 },
    { name: 'Sun', completed: 4, created: 2 },
  ],
  projectDistribution: [
    { name: 'Website Redesign', value: 35 },
    { name: 'Mobile App v2.0', value: 28 },
    { name: 'API Integration', value: 22 },
    { name: 'Security Audit', value: 15 },
  ],
  teamWorkload: [
    { name: 'Alex', tasks: 8, completed: 5 },
    { name: 'Sarah', tasks: 12, completed: 9 },
    { name: 'James', tasks: 6, completed: 4 },
    { name: 'Emma', tasks: 10, completed: 7 },
    { name: 'Michael', tasks: 7, completed: 3 },
  ],
  priorityBreakdown: [
    { name: 'High', value: 8, color: 'hsl(var(--destructive))' },
    { name: 'Medium', value: 12, color: 'hsl(var(--warning))' },
    { name: 'Low', value: 4, color: 'hsl(var(--success))' },
  ],
};
