import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { getCorsOrigins } from './config/cors'

import { connectDB } from './config/db'
import deviceRouter from './routes/deviceRoutes'
import contactRouter from './routes/contactRoutes'
import alertRouter from './routes/alertRoutes'
import notificationRouter from './routes/notificationRoutes'

dotenv.config()

const app = express()

// Vercel/most proxies terminate TLS in front of the app, so req.ip and the
// rate limiter need the forwarded headers trusted.
app.set('trust proxy', 1)

// Security middleware
app.use(helmet())
app.use(cors({
  origin: getCorsOrigins(),
  credentials: true,
}))

// Rate limiter
const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests. Please try again later.' } },
})
app.use(globalRateLimiter)

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Health check route
app.get('/health', (req: express.Request, res: express.Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API routes
app.use('/api/device', deviceRouter)
app.use('/api/contacts', contactRouter)
app.use('/api/alerts', alertRouter)
app.use('/api/notifications', notificationRouter)

// 404 handler
app.use((req: express.Request, res: express.Response) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  })
})

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err)
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  })
})

export default app