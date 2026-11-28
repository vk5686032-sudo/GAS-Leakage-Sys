import http from 'http'
import app from './app'
import { initializeSocketServer } from './sockets/server'
import { connectDB, disconnectDB } from './config/db'

const PORT = process.env.PORT || 5000

// Create HTTP server and initialize Socket.IO
const server = http.createServer(app)
initializeSocketServer(server)

// Connect to MongoDB
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Backend API running on port ${PORT}`)
    console.log(`Socket.IO initialized`)
  })
}).catch((err) => {
  console.error('Failed to connect to MongoDB:', err)
  process.exit(1)
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...')
  await disconnectDB()
  server.close()
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...')
  await disconnectDB()
  server.close()
  process.exit(0)
})