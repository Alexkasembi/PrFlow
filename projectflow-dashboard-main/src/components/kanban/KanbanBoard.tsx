// src/components/kanban/KanbanBoard.tsx
import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskCard } from './TaskCard';
import { useTaskRealtime, type Task } from '@/hooks/useTaskRealtime';
import { supabase, isSupabaseConnected } from '@/lib/supabaseClient';
import { tasks as mockTasks } from '@/data/mockData';
import { CreateTaskDialog } from '@/components/dialogs/CreateTaskDialog';

type Column = {
  id: 'todo' | 'in_progress' | 'review' | 'completed';
  title: string;
  color: string;
};

const columns: Column[] = [
  { id: 'todo', title: 'To Do', color: 'bg-muted-foreground' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-primary' },
  { id: 'review', title: 'Review', color: 'bg-warning' },
  { id: 'completed', title: 'Completed', color: 'bg-success' },
];

interface KanbanBoardProps {
  projectId?: string;
}

// Convert mock tasks to Task type
function convertMockTasks(mockData: typeof mockTasks): Task[] {
  return mockData.map(task => ({
    id: task.id,
    project_id: task.projectId,
    title: task.title,
    description: task.description,
    assignee_id: task.assignee.id,
    reporter_id: null,
    status: task.status,
    priority: task.priority,
    due_date: task.dueDate,
    position: 0,
    is_archived: false,
    created_at: task.createdAt,
    updated_at: task.createdAt,
    assignee: {
      full_name: task.assignee.name,
      avatar_url: task.assignee.avatar
    }
  }));
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<'todo' | 'in_progress' | 'review' | 'completed'>('todo');

  // Fetch initial tasks
  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  // Real-time updates
  useTaskRealtime({
    projectId,
    onInsert: (newTask) => {
      console.log('New task inserted:', newTask);
      setTasks(prev => [...prev, newTask]);
    },
    onUpdate: (updatedTask) => {
      console.log('Task updated:', updatedTask);
      setTasks(prev => prev.map(task => 
        task.id === updatedTask.id ? updatedTask : task
      ));
    },
    onDelete: (deletedTask) => {
      console.log('Task deleted:', deletedTask);
      setTasks(prev => prev.filter(task => task.id !== deletedTask.id));
    },
    enabled: isSupabaseConnected()
  });

  const fetchTasks = async () => {
    try {
      if (!isSupabaseConnected()) {
        // Use mock data if not connected
        const filteredMocks = projectId 
          ? mockTasks.filter(t => t.projectId === projectId)
          : mockTasks;
        setTasks(convertMockTasks(filteredMocks));
        setLoading(false);
        return;
      }

      console.log('Fetching tasks for project:', projectId);
      let query = supabase!
        .from('tasks')
        .select(`
          *,
          assignee:profiles(full_name, avatar_url)
        `)
        .eq('is_archived', false)
        .order('position', { ascending: true });

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      console.log('Fetched tasks:', data?.length);
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      // Fallback to mock data
      setTasks(convertMockTasks(mockTasks));
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    // Same position? no update.
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const newStatus = destination.droppableId as Task['status'];
    const newIndex = destination.index;
    
    console.log('Dragging task:', draggableId, 'to', newStatus, 'position', newIndex);

    // Optimistic update
    setTasks(prev => prev.map(task => 
      task.id === draggableId 
        ? { ...task, status: newStatus, position: newIndex }
        : task
    ));

    if (isSupabaseConnected()) {
      try {
        const { error } = await supabase!
          .from('tasks')
          .update({ 
            status: newStatus, 
            position: newIndex,
            updated_at: new Date().toISOString()
          })
          .eq('id', draggableId);

        if (error) {
          console.error('Supabase update error:', error);
          fetchTasks(); // Revert on error
        }
      } catch (error) {
        console.error('Error updating task:', error);
        fetchTasks();
      }
    }
  };

  const handleAddTask = (status: typeof defaultStatus) => {
    setDefaultStatus(status);
    setCreateDialogOpen(true);
  };

  const handleTaskCreated = (newTask: Task) => {
    setTasks(prev => [...prev, newTask]);
  };

  const getTasksByStatus = (status: Task['status']) =>
    tasks.filter((t) => t.status === status);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading tasks...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Project Tasks</h3>
        <p className="text-sm text-muted-foreground">
          {tasks.length} total tasks • Drag and drop to update status
        </p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map((column, index) => {
            const columnTasks = getTasksByStatus(column.id);
            
            return (
              <motion.div
                key={column.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${column.color}`} />
                    <h3 className="font-medium">{column.title}</h3>
                    <span className="text-sm text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                      {columnTasks.length}
                    </span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => handleAddTask(column.id)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`space-y-3 min-h-[200px] p-3 rounded-lg border-2 border-dashed transition-colors ${
                        snapshot.isDraggingOver 
                          ? 'bg-primary/10 border-primary/30' 
                          : 'bg-card/50 border-border'
                      }`}
                    >
                      {columnTasks.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                          No tasks in {column.title.toLowerCase()}
                        </div>
                      ) : (
                        columnTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`${snapshot.isDragging ? 'opacity-50' : ''}`}
                              >
                                <TaskCard task={task} isDragging={snapshot.isDragging} />
                              </div>
                            )}
                          </Draggable>
                        ))
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </motion.div>
            );
          })}
        </div>
      </DragDropContext>

      <CreateTaskDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen}
        defaultStatus={defaultStatus}
        projectId={projectId}
        onTaskCreated={handleTaskCreated}
      />
    </div>
  );
}
