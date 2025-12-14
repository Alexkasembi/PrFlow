-- supabase/seed.sql
-- Seed data for testing

-- Insert test profiles (these will link to auth.users when you sign up)
INSERT INTO profiles (id, full_name, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Alex Morgan', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'Sarah Chen', 'project_manager'),
  ('00000000-0000-0000-0000-000000000003', 'James Wilson', 'team_member'),
  ('00000000-0000-0000-0000-000000000004', 'Emma Davis', 'team_member'),
  ('00000000-0000-0000-0000-000000000005', 'Michael Brown', 'team_member')
ON CONFLICT (id) DO NOTHING;

-- Insert test projects
INSERT INTO projects (id, name, description, owner_id, color, progress) VALUES
  (gen_random_uuid(), 'Website Redesign', 'Complete overhaul of the company website', '00000000-0000-0000-0000-000000000001', '#00b8d4', 68),
  (gen_random_uuid(), 'Mobile App v2.0', 'New features and performance improvements', '00000000-0000-0000-0000-000000000001', '#7c3aed', 45),
  (gen_random_uuid(), 'API Integration', 'Third-party API integrations', '00000000-0000-0000-0000-000000000002', '#10b981', 82),
  (gen_random_uuid(), 'Security Audit', 'Comprehensive security review', '00000000-0000-0000-0000-000000000002', '#f59e0b', 30)
RETURNING id;

-- Note: You'll need to get the actual project IDs from above and insert them below
-- Or use this approach with a variable