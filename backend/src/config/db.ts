import mongoose from 'mongoose'
import EmergencyContact from '../models/EmergencyContact'

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gas_leakage'

// Serverless platforms reuse a warm process across requests, so the connection
// promise is cached here instead of opening a new connection per request.
const cache = globalThis as typeof globalThis & { _mongooseConnect?: Promise<void> }

export const connectDB = async (): Promise<void> => {
  if (!cache._mongooseConnect) {
    cache._mongooseConnect = mongoose
      .connect(MONGODB_URI)
      .then(() => {
        console.log('MongoDB connected successfully')
        // Drops the old unique (ownerId, slot) index so contacts can be an
        // unbounded list; slot is optional now. No-op once it is gone.
        return EmergencyContact.syncIndexes().catch((error) => {
          console.error('Failed to sync emergency contact indexes:', error)
        })
      })
      .catch((error) => {
        cache._mongooseConnect = undefined
        throw error
      })
  }

  await cache._mongooseConnect
}

// Disconnect helper
export const disconnectDB = async () => {
  cache._mongooseConnect = undefined
  await mongoose.disconnect()
}
