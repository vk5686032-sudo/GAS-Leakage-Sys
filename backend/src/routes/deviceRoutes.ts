import { Router, Request, Response } from 'express'
import {
  ingestReading,
  ingestHeartbeat,
  getDashboard,
  getReadings,
  getLatestReading,
} from '../controllers/deviceController'

const router = Router()

// POST /api/device/readings - Ingest sensor reading from ESP32
router.post('/readings', ingestReading)

// POST /api/device/heartbeat - Ingest device heartbeat
router.post('/heartbeat', ingestHeartbeat)

// GET /api/dashboard - Get dashboard data
router.get('/dashboard', getDashboard)

// GET /api/readings - Get paginated readings
router.get('/readings', getReadings)

// GET /api/readings/latest - Get latest valid reading
router.get('/readings/latest', getLatestReading)

export default router