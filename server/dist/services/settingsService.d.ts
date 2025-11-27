import { ISettingsData } from '../config/settingsStorage';
export declare class SettingsService {
    /**
     * Get global settings from file
     */
    static getSettings(): Promise<ISettingsData | null>;
    /**
     * Create or update global settings in file
     */
    static saveSettings(settingsData: {
        twilioAccountSid?: string;
        twilioAuthToken?: string;
        twilioPhoneNumber?: string;
        sendGridApiKey?: string;
        sendGridFromEmail?: string;
    }): Promise<ISettingsData>;
    /**
     * Check if Twilio settings are configured
     */
    static hasTwilioSettings(): Promise<boolean>;
    /**
     * Check if SendGrid settings are configured
     */
    static hasSendGridSettings(): Promise<boolean>;
}
//# sourceMappingURL=settingsService.d.ts.map