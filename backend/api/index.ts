import type { IncomingMessage, ServerResponse } from 'http'
import app from '../src/app'
import { connectDB } from '../src/config/db'

// Vercel serverless entry point. Every request must have the DB ready first, since
// the connection is not opened at boot like it is in src/server.ts.
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectDB()
  } catch (error) {
    console.error('MongoDB connection error:', error)
    res.statusCode = 503
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable' } }))
    return
  }

  ;(app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(req, res)
}
