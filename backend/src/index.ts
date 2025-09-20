import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import 'express-async-errors'

import { config } from '@/config/index.js'
import { logger } from '@/utils/logger.js'
import { rateLimiter } from '@/middleware/rateLimiter.js'
import { errorHandler } from '@/middleware/errorHandler.js'
import { authMiddleware } from '@/middleware/auth.js'

// Route imports
import healthRoutes from '@/routes/health.js'
import authRoutes from '@/routes/auth.js'
import taskRoutes from '@/routes/tasks.js'
import teamRoutes from '@/routes/teams.js'

const app = express()

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1)

// Security middleware
app.use(helmet())
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}))

// Request parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(compression())

// Logging
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }))

// Rate limiting
app.use(rateLimiter)

// Health check (no auth required)
app.use('/api/health', healthRoutes)

// Auth routes (no auth required)
app.use('/api/auth', authRoutes)

// Protected routes
app.use('/api/tasks', authMiddleware, taskRoutes)
app.use('/api/teams', authMiddleware, teamRoutes)

// Error handling
app.use(errorHandler)

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

const port = config.port

app.listen(port, () => {
  logger.info(`Server running on port ${port}`)
  logger.info(`Environment: ${config.env}`)
})