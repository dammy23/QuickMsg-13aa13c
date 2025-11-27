import mongoose, { Schema } from 'mongoose';
const settingsSchema = new Schema({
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
}, {
    timestamps: true,
});
export const Settings = mongoose.model('Settings', settingsSchema);
//# sourceMappingURL=Settings.js.map