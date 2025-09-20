import { z } from 'zod'

export const taskStatusSchema = z.enum(['todo', 'in_progress', 'review', 'done'])
export const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])
export const teamRoleSchema = z.enum(['owner', 'admin', 'member'])

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  description: z.string().max(2000, 'Description too long').optional(),
  priority: taskPrioritySchema,
  assignee_id: z.string().uuid().optional(),
  team_id: z.string().uuid('Invalid team ID'),
  due_date: z.string().optional().refine(
    (date) => !date || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/.test(date),
    'Invalid date format'
  ),
})

export const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long').optional(),
  description: z.string().max(2000, 'Description too long').optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee_id: z.string().uuid().optional(),
  due_date: z.string().optional().refine(
    (date) => !date || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/.test(date),
    'Invalid date format'
  ),
})

export const taskFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee_id: z.string().uuid().optional(),
  team_id: z.string().uuid().optional(),
})

export const createTeamSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  description: z.string().max(500, 'Description too long').optional(),
})

export const updateTeamSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
  description: z.string().max(500, 'Description too long').optional(),
})

export const addTeamMemberSchema = z.object({
  user_id: z.string().uuid('Invalid user ID'),
  role: teamRoleSchema.default('member'),
})