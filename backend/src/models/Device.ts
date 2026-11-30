import mongoose, { Document, Schema } from 'mongoose'

export type DeviceDocument = Document & {
  deviceId: string
  ownerId: string
  name: string
  status: 'ONLINE' | 'OFFLINE' | 'UNKNOWN'
  wifiConnected?: boolean
  sensorStatus?: 'OK' | 'ERROR' | 'UNKNOWN'
  lastSeenAt?: Date
  createdAt: Date
  updatedAt: Date
}

const DeviceSchema = new Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
    },
    ownerId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['ONLINE', 'OFFLINE', 'UNKNOWN'],
      default: 'UNKNOWN',
    },
    wifiConnected: {
      type: Boolean,
      default: false,
    },
    sensorStatus: {
      type: String,
      enum: ['OK', 'ERROR', 'UNKNOWN'],
      default: 'UNKNOWN',
    },
    lastSeenAt: {
      type: Date,
    },
  },
  { timestamps: true }
)

// Indexes (deviceId uniqueness comes from the field's `unique: true`)
DeviceSchema.index({ ownerId: 1 })

export default mongoose.model<DeviceDocument>('Device', DeviceSchema)