import { useState } from 'react';
import { Bell, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CreateTaskDialog } from '@/components/dialogs/CreateTaskDialog';
import { useAuth } from '@/hooks/useAuth';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { user } = useAuth();

  const userInitials = user?.email?.substring(0, 2).toUpperCase() || 'U';

  return (
    <>
      <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks, projects..."
                className="w-64 pl-9 bg-secondary/50 border-border/50 focus:bg-background"
              />
            </div>

            {/* New Task Button */}
            <Button size="sm" className="gap-2" onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Task</span>
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
            </Button>

            {/* User Avatar */}
            <Avatar className="w-8 h-8 cursor-pointer">
              {/* Note: In a real app, user metadata would have avatar_url. 
                  Supabase Auth user object doesn't have it by default unless in user_metadata */}
              <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.email || 'User'} />
              <AvatarFallback>{userInitials}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <CreateTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </>
  );
}
