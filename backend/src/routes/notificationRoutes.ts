import { Router } from 'express'
import { getNotifications, providerCallback } from '../controllers/deviceController'

const router = Router()

// GET /api/notifications - Notification attempts list
router.get('/', getNotifications)

// POST /api/notifications/provider-callback - Provider delivery webhook
router.post('/provider-callback', providerCallback)

export default router