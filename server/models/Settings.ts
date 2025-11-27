import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  userId: mongoose.Types.ObjectId;
  twilioAccountSid?: string;
  twilioAuthToken?: string;
  twilioPhoneNumber?: string;
  sendGridApiKey?: string;
  sendGridFromEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    twilioAccountSid: {
      type: String,
      default: '',
    },
    twilioAuthToken: {
      type: String,
      default: '',
    },
    twilioPhoneNumber: {
      type: String,
      default: '',
    },
    sendGridApiKey: {
      type: String,
      default: '',
    },
    sendGridFromEmail: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const Settings = mongoose.model<ISettings>('Settings', settingsSchema);
