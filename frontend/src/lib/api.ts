import axios, { AxiosError } from 'axios'
import { supabase } from './supabase'
import { Task, Team, ApiError, PaginatedResponse } from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      supabase.auth.signOut()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Task API
export const taskApi = {
  async list(params?: {
    page?: number
    limit?: number
    status?: string
    priority?: string
    team_id?: string
  }): Promise<PaginatedResponse<Task>> {
    const { data } = await apiClient.get('/tasks', { params })
    return data
  },

  async get(id: string): Promise<Task> {
    const { data } = await apiClient.get(`/tasks/${id}`)
    return data
  },

  async create(task: {
    title: string
    description?: string
    priority: string
    team_id: string
    assignee_id?: string
    due_date?: string
  }): Promise<Task> {
    const { data } = await apiClient.post('/tasks', task)
    return data
  },

  async update(id: string, updates: {
    title?: string
    description?: string
    status?: string
    priority?: string
    assignee_id?: string
    due_date?: string
  }): Promise<Task> {
    const { data } = await apiClient.put(`/tasks/${id}`, updates)
    return data
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/tasks/${id}`)
  },
}

// Team API
export const teamApi = {
  async list(): Promise<Team[]> {
    const { data } = await apiClient.get('/teams')
    return data
  },

  async get(id: string): Promise<Team> {
    const { data } = await apiClient.get(`/teams/${id}`)
    return data
  },

  async create(team: {
    name: string
    description?: string
  }): Promise<Team> {
    const { data } = await apiClient.post('/teams', team)
    return data
  },

  async update(id: string, updates: {
    name?: string
    description?: string
  }): Promise<Team> {
    const { data } = await apiClient.put(`/teams/${id}`, updates)
    return data
  },

  async addMember(teamId: string, member: {
    user_id: string
    role?: string
  }): Promise<void> {
    await apiClient.post(`/teams/${teamId}/members`, member)
  },

  async removeMember(teamId: string, userId: string): Promise<void> {
    await apiClient.delete(`/teams/${teamId}/members/${userId}`)
  },
}

export { apiClient }

// Error handling utility
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error || error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'An unexpected error occurred'
}