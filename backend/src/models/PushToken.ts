import mongoose, { Document, Schema } from 'mongoose'

export type PushTokenDocument = Document & {
  ownerId: string
  token: string
  platform: 'android'
  contactId: string
  createdAt: Date
  updatedAt: Date
}

const PushTokenSchema = new Schema(
  {
    ownerId: { type: String, required: true },
    token: { type: String, required: true, unique: true },
    platform: { type: String, enum: ['android'], required: true },
    contactId: { type: Schema.Types.ObjectId, ref: 'EmergencyContact', required: true },
  },
  { timestamps: true }
)

PushTokenSchema.index({ ownerId: 1 })
PushTokenSchema.index({ ownerId: 1, contactId: 1, updatedAt: -1 })

export default mongoose.model<PushTokenDocument>('PushToken', PushTokenSchema)