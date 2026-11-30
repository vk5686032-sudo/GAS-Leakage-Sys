const admin = require('firebase-admin')

function getMessaging() {
	if (admin.apps.length === 0) {
		const projectId = process.env.FIREBASE_PROJECT_ID || 'gasleakagesys'
		console.info('[FCM] Initializing Firebase Admin', {
			projectId,
			credential: 'applicationDefault',
		})

		try {
			admin.initializeApp({
				credential: admin.credential.applicationDefault(),
				projectId,
			})
		} catch (error) {
			console.error('[FCM] Firebase Admin initialization failed', getErrorDetails(error))
			throw error
		}
	}

	return admin.messaging()
}

function sendPushNotification(token, { title, body, data }) {
	return getMessaging().send({
		token,
		notification: { title, body },
		data,
	})
}

function getErrorDetails(error) {
	return {
		code: typeof error?.code === 'string' ? error.code : 'FCM_INITIALIZATION_FAILED',
		message: typeof error?.message === 'string' ? error.message : 'Unknown Firebase error',
	}
}

module.exports = { sendPushNotification }
