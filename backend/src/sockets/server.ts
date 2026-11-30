import { Server } from 'socket.io'
import http from 'http'
import { getCorsOrigins } from '../config/cors'

let io: any = null
let httpServer: any = null

export function initializeSocketServer(server: http.Server) {
  io = new Server(server, {
    cors: {
      origin: getCorsOrigins(),
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', (socket: any) => {
    console.log(`Client connected: ${socket.id}`)

    // Join user's room based on owner ID
    socket.join('owner_1')

    // Send current dashboard state to newly connected client
    sendCurrentState(socket)

    // Handle disconnect
    socket.on('disconnect', (reason: string) => {
      console.log(`Client disconnected: ${socket.id}, reason: ${reason}`)
    })
  })

  return io
}

export function getIo(): any {
  return io
}

// Emit new reading to connected clients
export function emitReadingNew(reading: any) {
  if (!io) return
  io.emit('reading:new', reading)
}

// Emit monitoring status change
export function emitMonitoringStatus(status: any) {
  if (!io) return
  io.emit('monitoring:status', status)
}

// Emit alert created
export function emitAlertCreated(alert: any) {
  if (!io) return
  io.emit('alert:created', alert)
}

// Emit alert cleared
export function emitAlertCleared(alertId: string) {
  if (!io) return
  io.emit('alert:cleared', { alertId })
}

// Emit device status
export function emitDeviceStatus(status: any) {
  if (!io) return
  io.emit('device:status', status)
}

// Emit notification updated
export function emitNotificationUpdated(notification: any) {
  if (!io) return
  io.emit('notification:updated', notification)
}

// Send current dashboard state to a connected client
async function sendCurrentState(socket: any) {
  try {
    // Fetch latest reading
    const latestReading = await fetchLatestReading()
    const device = await fetchDeviceStatus()

    socket.emit('initial:state', {
      reading: latestReading,
      device,
    })
  } catch (error: any) {
    console.error('Error sending current state:', error)
  }
}

// Fetch latest reading from DB
async function fetchLatestReading(): Promise<any> {
  const { default: GasReading } = await import('../models/GasReading')
  const reading = await GasReading.findOne({})
    .sort({ receivedAt: -1 })
    .limit(1)
    .lean()

  if (!reading) return null

  const threshold = 500
  const triggerValue = reading.reading

  let monitoringStatus: 'SAFE' | 'DANGER' | 'UNKNOWN' = 'UNKNOWN'
  if (triggerValue >= threshold) {
    monitoringStatus = 'DANGER'
  } else {
    monitoringStatus = 'SAFE'
  }

  return {
    id: reading._id.toString(),
    value: reading.reading,
    unit: reading.unit,
    monitoringStatus,
    recordedAt: reading.recordedAt,
    receivedAt: reading.receivedAt,
  }
}

// Fetch device status from DB
async function fetchDeviceStatus(): Promise<any> {
  const { default: Device } = await import('../models/Device')
  const device = await Device.findOne({}).lean()

  if (!device) {
    return {
      deviceId: 'device-001',
      status: 'OFFLINE',
      wifiConnected: false,
      sensorStatus: 'OK',
      lastSeenAt: null,
    }
  }

  const status: 'ONLINE' | 'OFFLINE' | 'UNKNOWN' = device.wifiConnected && device.lastSeenAt
    ? new Date().getTime() - device.lastSeenAt.getTime() < 120000
      ? 'ONLINE'
      : 'OFFLINE'
    : 'UNKNOWN'

  return {
    deviceId: device.deviceId,
    status,
    wifiConnected: device.wifiConnected,
    sensorStatus: device.sensorStatus,
    lastSeenAt: device.lastSeenAt,
  }
}