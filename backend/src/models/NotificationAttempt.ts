import mongoose, { Document, Schema } from 'mongoose'

export type NotificationAttemptDocument = Document & {
  ownerId: string
  alertId: string
  recipientType: 'OWNER' | 'PRIMARY' | 'SECONDARY'
  recipientName?: string
  maskedRecipient: string
  channel: 'SMS' | 'WHATSAPP' | 'EMAIL' | 'PUSH'
  status: 'QUEUED' | 'SENT_TO_PROVIDER' | 'DELIVERED' | 'FAILED'
  providerMessageId?: string
  failureCode?: string
  attemptedAt?: Date
  deliveredAt?: Date
  createdAt: Date
  updatedAt: Date
}

const NotificationAttemptSchema = new Schema(
  {
    ownerId: {
      type: String,
      required: true,
    },
    alertId: {
      type: String,
      required: true,
    },
    recipientType: {
      type: String,
      enum: ['OWNER', 'PRIMARY', 'SECONDARY'],
      required: true,
    },
    recipientName: {
      type: String,
    },
    maskedRecipient: {
      type: String,
      required: true,
    },
    channel: {
      type: String,
      enum: ['SMS', 'WHATSAPP', 'EMAIL', 'PUSH'],
      required: true,
    },
    status: {
      type: String,
      enum: ['QUEUED', 'SENT_TO_PROVIDER', 'DELIVERED', 'FAILED'],
      default: 'QUEUED',
    },
    providerMessageId: {
      type: String,
    },
    failureCode: {
      type: String,
    },
    attemptedAt: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
  },
  { timestamps: true }
)

export default mongoose.model<NotificationAttemptDocument>('NotificationAttempt', NotificationAttemptSchema)