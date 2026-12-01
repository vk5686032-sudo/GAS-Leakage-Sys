import mongoose, { Document, Schema } from 'mongoose'

export type EmergencyContactDocument = Document & {
  ownerId: string
  // Legacy fixed-slot label. Only set for contacts created through the old
  // PUT /contacts/primary|secondary routes (mobile app); new contacts have none.
  slot?: 'PRIMARY' | 'SECONDARY'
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

export default mongoose.model<EmergencyContactDocument>('EmergencyContact', EmergencyContactSchema)
