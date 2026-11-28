import { Router } from 'express'
import { getAlerts, getAlert } from '../controllers/deviceController'

const router = Router()

// GET /api/alerts - Get alert history with filtering
router.get('/', getAlerts)

// GET /api/alerts/:alertId - Get one alert with its notification attempts
router.get('/:alertId', getAlert)

export default router