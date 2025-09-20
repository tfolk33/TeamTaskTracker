import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '@/services/supabase.js'

const router = Router()

const signUpSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  full_name: z.string().min(1, 'Full name is required').optional(),
})

const signInSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
})

router.post('/signup', async (req, res) => {
  const { email, password, full_name } = signUpSchema.parse(req.body)

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
      },
    },
  })

  if (error) {
    return res.status(400).json({ error: error.message })
  }

  res.status(201).json({
    user: data.user,
    session: data.session,
  })
})

router.post('/signin', async (req, res) => {
  const { email, password } = signInSchema.parse(req.body)

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return res.status(401).json({ error: error.message })
  }

  res.json({
    user: data.user,
    session: data.session,
  })
})

router.post('/signout', async (req, res) => {
  const authHeader = req.headers.authorization

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    await supabase.auth.admin.signOut(token)
  }

  res.json({ message: 'Signed out successfully' })
})

export default router