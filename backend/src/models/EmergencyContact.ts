import mongoose, { Document, Schema } from 'mongoose'

export type EmergencyContactDocument = Document & {
  ownerId: string
  slot: 'PRIMARY' | 'SECONDARY'
  name: string
  mobileNumber: string
  createdAt: Date
  updatedAt: Date
}

const EmergencyContactSchema = new Schema(
  {
    ownerId: {
      type: String,
      required: true,
    },
    slot: {
      type: String,
      enum: ['PRIMARY', 'SECONDARY'],
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    mobileNumber: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
)

// Unique compound index on ownerId + slot
EmergencyContactSchema.index({ ownerId: 1, slot: 1 }, { unique: true })

export default mongoose.model<EmergencyContactDocument>('EmergencyContact', EmergencyContactSchema)