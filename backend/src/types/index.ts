export interface User {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  name: string
  description?: string
  owner_id: string
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  assignee_id?: string
  team_id: string
  due_date?: string
  created_by: string
  created_at: string
  updated_at: string
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface TeamMember {
  id: string
  team_id: string
  user_id: string
  role: TeamRole
  joined_at: string
}

export type TeamRole = 'owner' | 'admin' | 'member'

export interface CreateTaskRequest {
  title: string
  description?: string
  priority: TaskPriority
  assignee_id?: string
  team_id: string
  due_date?: string
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  assignee_id?: string
  due_date?: string
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface TaskFilters extends PaginationParams {
  status?: TaskStatus
  priority?: TaskPriority
  assignee_id?: string
  team_id?: string
}