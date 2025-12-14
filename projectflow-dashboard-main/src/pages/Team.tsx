import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, MoreHorizontal, Plus, Users } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export default function Team() {
  const [profile, setProfile] = useState<Tables<'profiles'> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      
      setProfile(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Team" subtitle="Manage your team members and their roles" />
        <div className="p-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header title="Team" subtitle="Manage your team members and their roles" />

      <div className="p-6">
        {/* Actions Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <p className="text-muted-foreground">
              {profile ? '1 team member' : 'No team members yet'}
            </p>
          </div>
          <Button size="sm" className="gap-2" disabled>
            <Plus className="w-4 h-4" />
            Invite Member
          </Button>
        </motion.div>

        {/* Team Grid */}
        {!profile ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-12 text-center"
          >
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No team members yet</h3>
            <p className="text-muted-foreground mb-6">
              Team collaboration features coming soon!
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="glass-card-hover rounded-xl p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name || 'User'} />
                    <AvatarFallback>{(profile.full_name || 'U').charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium text-foreground">{profile.full_name || 'User'}</h3>
                    <Badge variant="secondary" className="text-xs mt-1 bg-primary/10 text-primary">
                      Owner
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="w-8 h-8">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>

              <p className="text-sm text-muted-foreground mb-4">{profile.email}</p>

              <div className="flex items-center gap-2 mt-4">
                <Button variant="outline" size="sm" className="flex-1 gap-2" disabled>
                  <Mail className="w-4 h-4" />
                  Message
                </Button>
                <Button variant="secondary" size="sm" className="flex-1" disabled>
                  View Profile
                </Button>
              </div>
            </motion.div>

            {/* Invite Team Member Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="glass-card rounded-xl p-5 border-dashed flex flex-col items-center justify-center min-h-[200px] cursor-not-allowed opacity-60"
            >
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-3">
                <Plus className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">Invite team member</p>
              <p className="text-xs text-muted-foreground mt-1">(Coming soon)</p>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
