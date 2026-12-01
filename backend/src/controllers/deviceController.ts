import { Request, Response } from 'express'
import Device from '../models/Device'
import GasReading from '../models/GasReading'
import EmergencyContact from '../models/EmergencyContact'
import Alert from '../models/Alert'
import NotificationAttempt from '../models/NotificationAttempt'
import PushToken from '../models/PushToken'

const firebase = require('../service/firebase')

// Rate limiting counter
const rateLimitStore = new Map<string, { count: number; firstMs: number }>()

export const ingestReading = async (req: Request, res: Response) => {
  try {
    const { deviceId, reading, unit, gasPercentage, wifiConnected, sensorStatus, recordedAt } = req.body

    if (!deviceId || reading === undefined || !unit) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields: deviceId, reading, unit',
        },
      })
    }

    // Simple rate limiting - max 10 readings per minute per device
    const now = Date.now()
    const limitEntry = rateLimitStore.get(deviceId) || { count: 0, firstMs: now }
    if (now - limitEntry.firstMs > 60000) {
      limitEntry.count = 0
      limitEntry.firstMs = now
    }
    limitEntry.count++
    if (limitEntry.count > 10) {
      return res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many readings from this device. Please try again later.',
        },
      })
    }
    rateLimitStore.set(deviceId, limitEntry)

    // Find or create device
    let device = await Device.findOne({ deviceId })
    if (!device) {
      device = new Device({
        deviceId,
        ownerId: 'owner_1', // Single owner for now
        name: `Device ${deviceId}`,
      })
      await device.save()
    }

    // Update device status
    device.wifiConnected = wifiConnected ?? device.wifiConnected
    device.sensorStatus = sensorStatus ?? device.sensorStatus
    device.lastSeenAt = new Date()
    await device.save()

    // Create gas reading
    const monitoringStatus = evaluateMonitoringStatus(reading, unit)
    const gasReading = new GasReading({
      deviceId,
      ownerId: 'owner_1',
      reading,
      unit,
      gasPercentage,
      monitoringStatus,
      sensorStatus,
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
      receivedAt: new Date(),
    })

    await gasReading.save()

    // Evaluate alert threshold
    const threshold = 500 // Default threshold - in a real system, this would be configurable
    const triggerValue = Math.max(reading, gasPercentage || 0)

    let alertStatus = 'CLEARED'
    let alertCreated = false
    let alertToUpdate = await Alert.findOne({
      deviceId,
      status: 'ACTIVE',
    })

    if (triggerValue >= threshold) {
      if (!alertToUpdate) {
        // Create new alert
        alertToUpdate = new Alert({
          ownerId: 'owner_1',
          deviceId,
          status: 'ACTIVE',
          triggerReadingId: gasReading._id.toString(),
          triggerValue,
          unit,
          thresholdValue: threshold,
          startedAt: new Date(),
          peakValue: triggerValue,
        })
        await alertToUpdate.save()
        alertCreated = true
      } else {
        // Update existing alert
        if (triggerValue > (alertToUpdate.triggerValue || 0)) {
          alertToUpdate.triggerValue = triggerValue
        }
        if ((alertToUpdate.peakValue || 0) < triggerValue) {
          alertToUpdate.peakValue = triggerValue
        }
        await alertToUpdate.save()
      }
    } else if (triggerValue < (threshold - 100) && alertToUpdate?.status === 'ACTIVE') {
      // Clear alert if below clear threshold with hysteresis
      alertToUpdate.status = 'CLEARED'
      alertToUpdate.clearedAt = new Date()
      await alertToUpdate.save()
    }

    if (alertCreated && alertToUpdate) {
      try {
        await sendAlertPush(alertToUpdate)
      } catch (error) {
        console.error('Failed to send alert push notification:', error)
      }
    }

    // In a full implementation, would emit Socket.IO events here
    // and queue notification attempts

    return res.json({
      data: {
        readingId: gasReading._id,
        accepted: true,
        receivedAt: gasReading.receivedAt,
      },
    })
  } catch (error: any) {
    console.error('Error ingesting reading:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process reading',
      },
    })
  }
}

export const ingestHeartbeat = async (req: Request, res: Response) => {
  try {
    const { deviceId, wifiConnected, sensorStatus, firmwareVersion } = req.body

    if (!deviceId) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required field: deviceId',
        },
      })
    }

    // Find or create device
    let device = await Device.findOne({ deviceId })
    if (!device) {
      device = new Device({
        deviceId,
        ownerId: 'owner_1',
        name: `Device ${deviceId}`,
      })
    }

    // Update device status
    device.wifiConnected = wifiConnected ?? device.wifiConnected
    device.sensorStatus = sensorStatus ?? device.sensorStatus
    device.lastSeenAt = new Date()
    await device.save()

    return res.json({
      data: {
        deviceId,
        status: 'ONLINE',
      },
    })
  } catch (error: any) {
    console.error('Error ingesting heartbeat:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process heartbeat',
      },
    })
  }
}

export const getDashboard = async (req: Request, res: Response) => {
  try {
    // Get latest reading
    const latestReading = await GasReading.findOne({})
      .sort({ receivedAt: -1 })
      .lean()

    // Get device status. The stored status is never refreshed on its own, so it is
    // derived from how recently the device was last seen.
    const deviceDoc = await Device.findOne({}).lean()
    const offlineAfterMs = Number(process.env.DEVICE_OFFLINE_AFTER_SECONDS || 120) * 1000
    const lastSeenMs = deviceDoc?.lastSeenAt ? new Date(deviceDoc.lastSeenAt).getTime() : 0
    const device = deviceDoc
      ? { ...deviceDoc, status: Date.now() - lastSeenMs < offlineAfterMs ? 'ONLINE' as const : 'OFFLINE' as const }
      : null

    // Evaluate monitoring state
    let monitoringState: 'SAFE' | 'DANGER' | 'UNKNOWN' | 'STALE' = 'UNKNOWN'

    if (latestReading) {
      if (latestReading.monitoringStatus === 'DANGER') {
        monitoringState = 'DANGER'
      } else if (latestReading.monitoringStatus === 'SAFE') {
        // Check freshness - if reading is old, show UNKNOWN/STALE
        const ageMinutes = (new Date().getTime() - latestReading.receivedAt.getTime()) / 60000
        if (ageMinutes > 60) {
          monitoringState = 'STALE'
        } else {
          monitoringState = 'SAFE'
        }
      }
    } else if (!device || device.status === 'OFFLINE') {
      monitoringState = 'UNKNOWN'
    }

    // Get threshold - default to 500
    const threshold = 500

    return res.json({
      data: {
        latestReading: latestReading || null,
        device: device || {
          deviceId: 'device-001',
          status: 'OFFLINE',
          wifiConnected: false,
          sensorStatus: 'OK',
          lastSeenAt: null,
        },
        monitoringState,
        threshold,
      },
    })
  } catch (error: any) {
    console.error('Error fetching dashboard:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch dashboard data',
      },
    })
  }
}

export const getReadings = async (req: Request, res: Response) => {
  try {
    const { from, to, page, limit } = req.query
    const pageNum = page != null ? parseInt(page as string, 10) : 1
    const limitNum = limit != null ? Math.min(parseInt(limit as string, 10), 500) : 100

    let query: any = {}

    if (from || to) {
      query.recordedAt = {}
      if (from) query.recordedAt.$gte = new Date(from as string)
      if (to) query.recordedAt.$lte = new Date(to as string)
    }

    const readings = await GasReading.find(query)
      .sort({ recordedAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()

    const total = await GasReading.countDocuments(query)

    return res.json({
      data: {
        readings,
        page: pageNum,
        limit: limitNum,
        total,
      },
    })
  } catch (error: any) {
    console.error('Error fetching readings:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch readings',
      },
    })
  }
}

export const getLatestReading = async (req: Request, res: Response) => {
  try {
    const reading = await GasReading.findOne({})
      .sort({ receivedAt: -1 })
      .lean()

    if (!reading) {
      return res.json({
        data: null,
        freshness: { stale: true, minutesOld: null },
      })
    }

    const ageMinutes = (new Date().getTime() - reading.receivedAt.getTime()) / 60000

    return res.json({
      data: {
        ...reading,
        ageMinutes,
      },
      freshness: {
        stale: ageMinutes > 60,
        minutesOld: Math.round(ageMinutes),
      },
    })
  } catch (error: any) {
    console.error('Error fetching latest reading:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch latest reading',
      },
    })
  }
}

export const getContacts = async (req: Request, res: Response) => {
  try {
    const contacts = await EmergencyContact.find({ ownerId: 'owner_1' })
      .sort({ createdAt: 1 })
      .lean()

    return res.json({
      data: contacts.map((c) => ({
        id: c._id.toString(),
        slot: c.slot,
        name: c.name,
        mobileNumber: c.mobileNumber,
        maskedMobile: maskPhoneNumber(c.mobileNumber),
      })),
    })
  } catch (error: any) {
    console.error('Error fetching contacts:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch contacts',
      },
    })
  }
}

export const upsertContact = async (req: Request, res: Response) => {
  try {
    // Route is /primary or /secondary (no :slot param)
    const slot = req.path.replace('/', '').toUpperCase() as 'PRIMARY' | 'SECONDARY'
    const { name, mobileNumber } = req.body

    const validationError = validateContactInput(name, mobileNumber)
    if (validationError) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: validationError },
      })
    }

    let contact = await EmergencyContact.findOne({ ownerId: 'owner_1', slot } as any)

    if (contact) {
      // Update existing
      contact.name = name
      contact.mobileNumber = mobileNumber
      await contact.save()
    } else {
      // Create new
      contact = new EmergencyContact({
        ownerId: 'owner_1',
        slot,
        name,
        mobileNumber,
      })
      await contact.save()
    }

    return res.json({ data: serializeContact(contact) })
  } catch (error: any) {
    console.error('Error upserting contact:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to save contact',
      },
    })
  }
}

// Adds a contact to the list instead of replacing an existing one.
export const createContact = async (req: Request, res: Response) => {
  try {
    const { name, mobileNumber } = req.body

    const validationError = validateContactInput(name, mobileNumber)
    if (validationError) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: validationError },
      })
    }

    const contact = await EmergencyContact.create({
      ownerId: 'owner_1',
      name,
      mobileNumber,
    })

    return res.status(201).json({ data: serializeContact(contact) })
  } catch (error: any) {
    console.error('Error creating contact:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to save contact',
      },
    })
  }
}

export const deleteContactById = async (req: Request, res: Response) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'A valid contact ID is required' },
      })
    }

    const result = await EmergencyContact.findOneAndDelete({
      _id: req.params.id,
      ownerId: 'owner_1',
    })

    if (!result) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Contact not found' },
      })
    }

    return res.json({ data: { deleted: true } })
  } catch (error: any) {
    console.error('Error deleting contact:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete contact',
      },
    })
  }
}

function validateContactInput(name: unknown, mobileNumber: unknown): string | null {
  if (!name || !mobileNumber) return 'Name and mobile number are required'
  // Basic E.164 check
  if (!/^\+[1-9]\d{1,14}$/.test(String(mobileNumber))) {
    return 'Invalid phone number format. Use E.164 format (e.g., +911234567890)'
  }
  return null
}

function serializeContact(contact: any) {
  return {
    id: contact._id.toString(),
    slot: contact.slot,
    name: contact.name,
    mobileNumber: contact.mobileNumber,
    maskedMobile: maskPhoneNumber(contact.mobileNumber),
  }
}

export const deleteContact = async (req: Request, res: Response) => {
  try {
    const slot = req.path.replace('/', '').toUpperCase() as 'PRIMARY' | 'SECONDARY'

    const result = await EmergencyContact.findOneAndDelete({
      ownerId: 'owner_1',
      slot,
    } as any)

    if (!result) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Contact not found',
        },
      })
    }

    return res.json({
      data: { deleted: true },
    })
  } catch (error: any) {
    console.error('Error deleting contact:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete contact',
      },
    })
  }
}

export const getAlerts = async (req: Request, res: Response) => {
  try {
    const { from, to, status, page, limit } = req.query
    const pageNum = page != null ? parseInt(page as string, 10) : 1
    const limitNum = limit != null ? Math.min(parseInt(limit as string, 10), 200) : 50

    let query: any = {}

    if (status) {
      query.status = status
    }

    if (from || to) {
      query.startedAt = {}
      if (from) query.startedAt.$gte = new Date(from as string)
      if (to) query.startedAt.$lte = new Date(to as string)
    }

    const alerts = await Alert.find(query)
      .sort({ startedAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()

    const total = await Alert.countDocuments(query)

    return res.json({
      data: alerts,
      page: pageNum,
      limit: limitNum,
      total,
    })
  } catch (error: any) {
    console.error('Error fetching alerts:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch alerts',
      },
    })
  }
}

export const getAlert = async (req: Request, res: Response) => {
  try {
    const { alertId } = req.params

    const alert = await Alert.findById(alertId).lean()
    const notifications = await NotificationAttempt.find({ alertId }).lean()

    if (!alert) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Alert not found',
        },
      })
    }

    return res.json({
      data: {
        ...alert,
        notifications,
      },
    })
  } catch (error: any) {
    console.error('Error fetching alert:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch alert',
      },
    })
  }
}

export const getNotifications = async (req: Request, res: Response) => {
  try {
    const { page, limit } = req.query
    const pageNum = page != null ? parseInt(page as string, 10) : 1
    const limitNum = limit != null ? Math.min(parseInt(limit as string, 10), 200) : 50

    const notifications = await NotificationAttempt.find({})
      .sort({ attemptedAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()

    const total = await NotificationAttempt.countDocuments({})

    return res.json({
      data: notifications,
      page: pageNum,
      limit: limitNum,
      total,
    })
  } catch (error: any) {
    console.error('Error fetching notifications:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch notifications',
      },
    })
  }
}

export const providerCallback = async (req: Request, res: Response) => {
  try {
    const { providerMessageId, status, failureCode, alertId, recipient } = req.body

    // In a real implementation, verify webhook signature here

    let update: any = {}
    if (status === 'DELIVERED') {
      update = { status: 'DELIVERED', deliveredAt: new Date() }
    } else if (status === 'FAILED') {
      update = { status: 'FAILED', failureCode, attemptedAt: new Date() }
    } else if (status === 'SENT_TO_PROVIDER') {
      update = { status: 'SENT_TO_PROVIDER', attemptedAt: new Date() }
    }

    if (alertId) {
      await NotificationAttempt.findOneAndUpdate(
        { alertId, recipientType: recipient || 'PRIMARY' },
        { ...update, providerMessageId }
      )
    } else {
      await NotificationAttempt.findOneAndUpdate(
        { providerMessageId },
        { ...update }
      )
    }

    return res.json({ success: true })
  } catch (error: any) {
    console.error('Error processing provider callback:', error)
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to process provider callback',
      },
    })
  }
}

// Helper: mask phone number for display
function maskPhoneNumber(phone: string): string {
  if (phone.length < 4) return phone
  const visible = phone.slice(0, 3)
  const masked = phone.slice(3).replace(/\d/g, '*')
  return visible + masked
}

// Evaluate monitoring status based on reading value and unit
function evaluateMonitoringStatus(reading: number, unit: string): 'SAFE' | 'DANGER' | 'UNKNOWN' {
  // Default threshold - in production this would come from configuration
  const threshold = 500

  // If unit is adc (analog-to-digital conversion), use the reading directly
  // If unit is ppm or other, use appropriate threshold
  if (unit === 'adc' || !unit) {
    if (reading >= threshold) {
      return 'DANGER'
    }
    // Hysteresis: clear threshold is lower
    if (reading < threshold - 100) {
      return 'SAFE'
    }
    return 'UNKNOWN'
  }

  // For other units, use the reading as-is with the default threshold
  if (reading >= threshold) {
    return 'DANGER'
  }
  if (reading < threshold - 100) {
    return 'SAFE'
  }
  return 'UNKNOWN'
}

export const registerPushToken = async (req: Request, res: Response) => {
  try {
    const { token, platform, name, mobileNumber } = req.body
    const normalizedToken = typeof token === 'string' ? token.trim() : ''
    const normalizedName = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : ''
    const normalizedMobileNumber = typeof mobileNumber === 'string'
      ? normalizeContactPhone(mobileNumber)
      : ''
    console.info('[Push] Device token registration received', {
      platform,
      tokenProvided: Boolean(normalizedToken),
      tokenLength: normalizedToken.length,
      identityProvided: Boolean(normalizedName && normalizedMobileNumber),
    })

    if (!normalizedToken || normalizedToken.length > 4096 || platform !== 'android' || !normalizedName || !normalizedMobileNumber) {
      console.warn('[Push] Device token registration rejected', {
        platform,
        tokenProvided: Boolean(normalizedToken),
        tokenLength: normalizedToken.length,
        identityProvided: Boolean(normalizedName && normalizedMobileNumber),
      })
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'A valid Android push token, contact name, and mobile number are required.',
        },
      })
    }

    const contacts = await EmergencyContact.find({ ownerId: 'owner_1' }).lean()
    const matchingContacts = contacts.filter((contact) => (
      contact.name.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedName.toLowerCase()
      && normalizeContactPhone(contact.mobileNumber) === normalizedMobileNumber
    ))

    if (matchingContacts.length !== 1) {
      console.warn('[Push] Device token identity did not match exactly one emergency contact', {
        matchCount: matchingContacts.length,
      })
      return res.status(matchingContacts.length ? 409 : 404).json({
        error: {
          code: matchingContacts.length ? 'AMBIGUOUS_CONTACT' : 'CONTACT_NOT_FOUND',
          message: matchingContacts.length
            ? 'More than one emergency contact matches this name and number.'
            : 'No emergency contact matches this name and number.',
        },
      })
    }

    const contact = matchingContacts[0]
    await PushToken.findOneAndUpdate(
      { token: normalizedToken },
      {
        ownerId: 'owner_1',
        token: normalizedToken,
        platform,
        contactId: contact._id,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
    console.info('[Push] Device token registered', {
      ownerId: 'owner_1',
      platform,
      token: maskPushToken(normalizedToken),
      contactId: contact._id.toString(),
    })

    return res.json({ data: { registered: true, contactId: contact._id.toString() } })
  } catch (error) {
    console.error('[Push] Device token registration failed', getPushErrorDetails(error))
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to register push token',
      },
    })
  }
}

export const sendManualAlertPush = async (req: Request, res: Response) => {
  try {
    console.info('[Push] Manual alert requested')
    const notification = {
      title: 'Gas Leakage System Alert',
      body: 'A alert was sent from the dashboard. Please check the gas monitoring system.',
      data: { type: 'MANUAL_ALERT' },
    }
    const contactId = req.body?.contactId
    let result

    if (contactId !== undefined) {
      if (typeof contactId !== 'string' || !/^[a-f\d]{24}$/i.test(contactId)) {
        return res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'A valid contact ID is required.' },
        })
      }

      const contact = await EmergencyContact.findOne({ _id: contactId, ownerId: 'owner_1' }).lean()
      if (!contact) {
        return res.status(404).json({
          error: { code: 'CONTACT_NOT_FOUND', message: 'Emergency contact was not found.' },
        })
      }

      result = await sendPushToLatestDevice(notification, contact)
    } else {
      const contacts = await EmergencyContact.find({ ownerId: 'owner_1' }).sort({ slot: 1 }).lean()
      const contactResults = await Promise.all(contacts.map((contact) => sendPushToLatestDevice(notification, contact)))
      const accepted = contactResults.reduce((total, contactResult) => total + contactResult.accepted, 0)
      result = { total: contacts.length, accepted, failed: contacts.length - accepted }
    }

    if (result.total === 0) {
      console.warn('[Push] Manual alert not sent: no matching contact device token', { contactId })
      return res.status(404).json({
        error: {
          code: 'NO_REGISTERED_DEVICES',
          message: contactId
            ? 'No app device is registered for this emergency contact.'
            : 'No emergency-contact app devices are registered.',
        },
      })
    }

    console.info('[Push] Manual alert finished', result)
    return res.json({ data: result })
  } catch (error) {
    console.error('[Push] Manual alert request failed', getPushErrorDetails(error))
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to send alert push notifications.',
      },
    })
  }
}

async function sendAlertPush(alert: any): Promise<void> {
  const contacts = await EmergencyContact.find({ ownerId: 'owner_1' }).sort({ slot: 1 }).lean()
  await Promise.all(contacts.map((contact) => sendPushToLatestDevice({
    alertId: alert._id.toString(),
    title: 'Gas leakage detected',
    body: `Reading ${alert.triggerValue} ${alert.unit} crossed the safety threshold.`,
    data: { alertId: alert._id.toString(), type: 'GAS_ALERT' },
  }, contact)))
}

async function sendPushToLatestDevice(
  notification: {
  alertId?: string
  title: string
  body: string
  data: Record<string, string>
  },
  contact: { _id: { toString(): string }; name: string; slot?: 'PRIMARY' | 'SECONDARY' }
): Promise<{ total: number; accepted: number; failed: number }> {
  const contactId = contact._id.toString()
  console.info('[Push] Looking up latest registered device token for contact', { contactId })
  const devices = await PushToken.find({ ownerId: 'owner_1', contactId })
    .sort({ updatedAt: -1, createdAt: -1 })
    .limit(1)
    .lean()
  console.info('[Push] Latest contact device token found', { contactId, count: devices.length })

  const results = await Promise.all(devices.map(async (device) => {
    const maskedToken = maskPushToken(device.token)
    const attempt = {
      ownerId: 'owner_1',
      ...(notification.alertId ? { alertId: notification.alertId } : {}),
      recipientType: contact.slot || 'PRIMARY',
      recipientName: contact.name,
      maskedRecipient: maskedToken,
      channel: 'PUSH' as const,
      attemptedAt: new Date(),
    }

    let status: 'SENT_TO_PROVIDER' | 'FAILED'
    let providerMessageId: string | undefined
    let failureCode: string | undefined

    try {
      console.info('[Push] Sending FCM notification', { token: maskedToken })
      providerMessageId = await firebase.sendPushNotification(device.token, {
        title: notification.title,
        body: `For ${contact.name}: ${notification.body}`,
        data: { ...notification.data, contactId },
      })
      status = 'SENT_TO_PROVIDER'
      console.info('[Push] FCM accepted notification', {
        token: maskedToken,
        providerMessageId,
      })
    } catch (error: any) {
      status = 'FAILED'
      failureCode = typeof error?.code === 'string' ? error.code : 'FCM_SEND_FAILED'
      console.error('[Push] FCM rejected notification', {
        token: maskedToken,
        ...getPushErrorDetails(error),
      })
    }

    try {
      await NotificationAttempt.create({
        ...attempt,
        status,
        ...(providerMessageId ? { providerMessageId } : {}),
        ...(failureCode ? { failureCode } : {}),
      })
      console.info('[Push] Notification attempt recorded', { token: maskedToken, status })
    } catch (error) {
      console.error('[Push] Failed to record notification attempt', {
        token: maskedToken,
        status,
        ...getPushErrorDetails(error),
      })
      throw error
    }

    return status
  }))

  const accepted = results.filter((status) => status === 'SENT_TO_PROVIDER').length
  const summary = { total: devices.length, accepted, failed: devices.length - accepted }
  console.info('[Push] FCM delivery summary', summary)
  return summary
}

function maskPushToken(token: string): string {
  return token.length <= 8 ? '********' : `${token.slice(0, 4)}...${token.slice(-4)}`
}

function normalizeContactPhone(value: string): string {
  return value.replace(/\D/g, '')
}

function getPushErrorDetails(error: any): { code: string; message: string } {
  return {
    code: typeof error?.code === 'string' ? error.code : 'FCM_SEND_FAILED',
    message: typeof error?.message === 'string' ? error.message : 'Unknown push notification error',
  }
}