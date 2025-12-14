// src/lib/supabaseServer.ts
import { createClient } from '@supabase/supabase-js';

// For server-side usage only
const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing Supabase service role environment variables. Check your server .env file.');
}

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);