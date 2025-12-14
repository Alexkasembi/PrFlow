// src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types'; // We'll generate this

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const useMockData = import.meta.env.VITE_MOCK_DATA === 'true';

// Validate environment variables
if (!useMockData && (!supabaseUrl || !supabaseAnonKey)) {
  console.error('Missing Supabase environment variables');
  console.error('Set VITE_MOCK_DATA=true for development without Supabase');
  console.error('Or set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
}

export const supabase = !useMockData && supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      },
      global: {
        headers: { 'x-application-name': 'projectflow' }
      }
    })
  : null;

// Generate TypeScript types from your database
// Run: npx supabase gen types typescript --project-id your-project-id > src/lib/database.types.ts

export const isSupabaseConnected = () => !!supabase;

// Helper to get current user
export const getCurrentUser = async () => {
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Helper to get session
export const getSession = async () => {
  if (!supabase) return null;
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};