import { z } from 'zod'

export const taskStatusSchema = z.enum(['todo', 'in_progress', 'review', 'done'])
export const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])
export const teamRoleSchema = z.enum(['owner', 'admin', 'member'])

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  description: z.string().max(2000, 'Description too long').optional(),
  priority: taskPrioritySchema,
  team_id: z.string().min(1, 'Team is required'),
  assignee_id: z.string().optional(),
  due_date: z.string().optional(),
})

export const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long').optional(),
  description: z.string().max(2000, 'Description too long').optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee_id: z.string().optional(),
  due_date: z.string().optional(),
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
  user_id: z.string().min(1, 'User ID is required'),
  role: teamRoleSchema.default('member'),
})

export type CreateTaskForm = z.infer<typeof createTaskSchema>
export type UpdateTaskForm = z.infer<typeof updateTaskSchema>
export type CreateTeamForm = z.infer<typeof createTeamSchema>
export type UpdateTeamForm = z.infer<typeof updateTeamSchema>
export type AddTeamMemberForm = z.infer<typeof addTeamMemberSchema>