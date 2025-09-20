import { Router } from 'express'
import { supabaseAdmin } from '@/services/supabase.js'
import { AuthenticatedRequest } from '@/middleware/auth.js'
import {
  createTaskSchema,
  updateTaskSchema,
  taskFiltersSchema,
} from '@/utils/validation.js'

const router = Router()

// GET /api/tasks - List tasks with filtering and pagination
router.get('/', async (req: AuthenticatedRequest, res) => {
  const filters = taskFiltersSchema.parse(req.query)
  const userId = req.user!.id

  let query = supabaseAdmin
    .from('tasks')
    .select(`
      *,
      assignee:profiles!tasks_assignee_id_fkey(id, email, full_name),
      created_by_user:profiles!tasks_created_by_fkey(id, email, full_name),
      team:teams(id, name)
    `)
    .order('created_at', { ascending: false })

  // Filter by team membership - user can only see tasks from teams they belong to
  const { data: userTeams } = await supabaseAdmin
    .from('team_members')
    .select('team_id')
    .eq('user_id', userId)

  if (userTeams && userTeams.length > 0) {
    const teamIds = userTeams.map(tm => tm.team_id)
    query = query.in('team_id', teamIds)
  } else {
    // User is not in any teams, return empty result
    return res.json({
      data: [],
      page: filters.page,
      limit: filters.limit,
      total: 0,
      hasMore: false,
    })
  }

  // Apply filters
  if (filters.status) {
    query = query.eq('status', filters.status)
  }
  if (filters.priority) {
    query = query.eq('priority', filters.priority)
  }
  if (filters.assignee_id) {
    query = query.eq('assignee_id', filters.assignee_id)
  }
  if (filters.team_id) {
    query = query.eq('team_id', filters.team_id)
  }

  // Apply pagination
  const from = (filters.page - 1) * filters.limit
  const to = from + filters.limit - 1
  query = query.range(from, to)

  const { data: tasks, error, count } = await query

  if (error) {
    return res.status(500).json({ error: 'Failed to fetch tasks' })
  }

  const total = count || 0
  const hasMore = from + filters.limit < total

  res.json({
    data: tasks,
    page: filters.page,
    limit: filters.limit,
    total,
    hasMore,
  })
})

// GET /api/tasks/:id - Get single task
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params
  const userId = req.user!.id

  const { data: task, error } = await supabaseAdmin
    .from('tasks')
    .select(`
      *,
      assignee:profiles!tasks_assignee_id_fkey(id, email, full_name),
      created_by_user:profiles!tasks_created_by_fkey(id, email, full_name),
      team:teams(id, name)
    `)
    .eq('id', id)
    .single()

  if (error || !task) {
    return res.status(404).json({ error: 'Task not found' })
  }

  // Check if user has access to this task (member of the team)
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('id')
    .eq('team_id', task.team_id)
    .eq('user_id', userId)
    .single()

  if (!membership) {
    return res.status(403).json({ error: 'Access denied' })
  }

  res.json(task)
})

// POST /api/tasks - Create new task
router.post('/', async (req: AuthenticatedRequest, res) => {
  const taskData = createTaskSchema.parse(req.body)
  const userId = req.user!.id

  // Check if user is a member of the team
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', taskData.team_id)
    .eq('user_id', userId)
    .single()

  if (!membership) {
    return res.status(403).json({ error: 'You are not a member of this team' })
  }

  const { data: task, error } = await supabaseAdmin
    .from('tasks')
    .insert({
      ...taskData,
      created_by: userId,
      status: 'todo', // Default status
    })
    .select(`
      *,
      assignee:profiles!tasks_assignee_id_fkey(id, email, full_name),
      created_by_user:profiles!tasks_created_by_fkey(id, email, full_name),
      team:teams(id, name)
    `)
    .single()

  if (error) {
    return res.status(500).json({ error: 'Failed to create task' })
  }

  res.status(201).json(task)
})

// PUT /api/tasks/:id - Update task
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params
  const updateData = updateTaskSchema.parse(req.body)
  const userId = req.user!.id

  // Get current task
  const { data: currentTask, error: fetchError } = await supabaseAdmin
    .from('tasks')
    .select('team_id, created_by')
    .eq('id', id)
    .single()

  if (fetchError || !currentTask) {
    return res.status(404).json({ error: 'Task not found' })
  }

  // Check if user has access to this task
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', currentTask.team_id)
    .eq('user_id', userId)
    .single()

  if (!membership) {
    return res.status(403).json({ error: 'Access denied' })
  }

  const { data: task, error } = await supabaseAdmin
    .from('tasks')
    .update(updateData)
    .eq('id', id)
    .select(`
      *,
      assignee:profiles!tasks_assignee_id_fkey(id, email, full_name),
      created_by_user:profiles!tasks_created_by_fkey(id, email, full_name),
      team:teams(id, name)
    `)
    .single()

  if (error) {
    return res.status(500).json({ error: 'Failed to update task' })
  }

  res.json(task)
})

// DELETE /api/tasks/:id - Delete task
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params
  const userId = req.user!.id

  // Get current task
  const { data: currentTask, error: fetchError } = await supabaseAdmin
    .from('tasks')
    .select('team_id, created_by')
    .eq('id', id)
    .single()

  if (fetchError || !currentTask) {
    return res.status(404).json({ error: 'Task not found' })
  }

  // Check if user has access (team member and either created the task or is admin/owner)
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', currentTask.team_id)
    .eq('user_id', userId)
    .single()

  if (!membership) {
    return res.status(403).json({ error: 'Access denied' })
  }

  if (currentTask.created_by !== userId && !['admin', 'owner'].includes(membership.role)) {
    return res.status(403).json({ error: 'Only task creator or team admin can delete tasks' })
  }

  const { error } = await supabaseAdmin
    .from('tasks')
    .delete()
    .eq('id', id)

  if (error) {
    return res.status(500).json({ error: 'Failed to delete task' })
  }

  res.status(204).send()
})

export default router