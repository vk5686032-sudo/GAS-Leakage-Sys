import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { getNotifications, providerCallback, registerPushToken, sendManualAlertPush } from '../controllers/deviceController'

const router = Router()

// GET /api/notifications - Notification attempts list
router.get('/', getNotifications)

// POST /api/notifications/register-device - Register an FCM device token
router.post('/register-device', registerPushToken)

// POST /api/notifications/send-alert - Send a manual push alert to registered devices
router.post('/send-alert', rateLimit({
	windowMs: 60 * 1000,
	limit: 5,
	message: {
		error: {
			code: 'RATE_LIMIT_EXCEEDED',
			message: 'Please wait before sending another alert.',
		},
	},
}), sendManualAlertPush)

// POST /api/notifications/provider-callback - Provider delivery webhook
router.post('/provider-callback', providerCallback)

export default router