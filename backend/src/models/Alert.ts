import mongoose, { Document, Schema } from 'mongoose'

export type AlertDocument = Document & {
  ownerId: string
  deviceId: string
  status: 'ACTIVE' | 'CLEARED'
  triggerReadingId: string
  triggerValue: number
  unit: string
  thresholdValue: number
  startedAt: Date
  clearedAt?: Date
  peakValue?: number | null
  createdAt: Date
  updatedAt: Date
}

const AlertSchema = new Schema(
  {
    ownerId: {
      type: String,
      required: true,
    },
    deviceId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'CLEARED'],
      default: 'ACTIVE',
    },
    triggerReadingId: {
      type: String,
      required: true,
    },
    triggerValue: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
    },
    thresholdValue: {
      type: Number,
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    clearedAt: {
      type: Date,
    },
    peakValue: {
      type: Number,
    },
  },
  { timestamps: true }
)

export default mongoose.model<AlertDocument>('Alert', AlertSchema)