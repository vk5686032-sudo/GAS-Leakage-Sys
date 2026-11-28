import mongoose, { Document, Schema } from 'mongoose'

export type GasReadingDocument = Document & {
  deviceId: string
  ownerId: string
  reading: number
  unit: string
  gasPercentage?: number | null
  monitoringStatus: 'SAFE' | 'DANGER' | 'UNKNOWN'
  sensorStatus?: 'OK' | 'ERROR' | 'UNKNOWN'
  recordedAt: Date
  receivedAt: Date
}

const GasReadingSchema = new Schema(
  {
    deviceId: {
      type: String,
      required: true,
    },
    ownerId: {
      type: String,
      required: true,
    },
    reading: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
    },
    gasPercentage: {
      type: Number,
      default: null,
    },
    monitoringStatus: {
      type: String,
      enum: ['SAFE', 'DANGER', 'UNKNOWN'],
      default: 'UNKNOWN',
    },
    sensorStatus: {
      type: String,
      enum: ['OK', 'ERROR', 'UNKNOWN'],
      default: 'OK',
    },
    recordedAt: {
      type: Date,
      required: true,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
)

// Compound indexes for querying by device and owner
GasReadingSchema.index({ deviceId: 1, recordedAt: -1 })
GasReadingSchema.index({ ownerId: 1, recordedAt: -1 })

export default mongoose.model<GasReadingDocument>('GasReading', GasReadingSchema)