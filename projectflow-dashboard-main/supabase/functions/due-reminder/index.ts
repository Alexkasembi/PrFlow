// supabase/functions/due-reminder/index.ts
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)

    const { data: tasks, error } = await supabaseClient
      .from('tasks')
      .select('*')
      .gte('due_date', now.toISOString())
      .lte('due_date', tomorrow.toISOString())
      .neq('status', 'completed')

    if (error) throw error

    if (tasks && tasks.length > 0) {
      const notifications = tasks.map(task => ({
        user_id: task.assignee_id,
        actor_id: task.reporter_id,
        project_id: task.project_id,
        task_id: task.id,
        type: 'task_due_soon',
        title: 'Task Due Soon',
        message: `"${task.title}" is due tomorrow`,
        metadata: { due_date: task.due_date }
      }))

      await supabaseClient.from('notifications').insert(notifications)
    }

    return new Response(
      JSON.stringify({ success: true, notified: tasks?.length || 0 }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
