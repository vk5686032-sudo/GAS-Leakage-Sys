const admin = require('firebase-admin')

function getMessaging() {
	if (admin.apps.length === 0) {
		const projectId = process.env.FIREBASE_PROJECT_ID
		const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
		const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')

		if (!projectId || !clientEmail || !privateKey) {
			throw new Error('Firebase Admin credentials are missing. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.')
		}

		console.info('[FCM] Initializing Firebase Admin', {
			projectId,
			credential: 'environment',
		})

		try {
			admin.initializeApp({
				credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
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
