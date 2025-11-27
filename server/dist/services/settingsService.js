import { SettingsStorage } from '../config/settingsStorage';
export class SettingsService {
    /**
     * Get global settings from file
     */
    static async getSettings() {
        try {
            console.log('Fetching global settings from file');
            const settings = await SettingsStorage.read();
            if (!settings) {
                console.log('No settings found');
                return null;
            }
            console.log('Settings retrieved successfully');
            return settings;
        }
        catch (error) {
            console.error('Error fetching settings:', error);
            throw new Error('Failed to fetch settings');
        }
    }
    /**
     * Create or update global settings in file
     */
    static async saveSettings(settingsData) {
        try {
            console.log('Saving global settings to file');
            // Read existing settings
            const existingSettings = await SettingsStorage.read();
            // Merge with new data
            const updatedSettings = {
                ...existingSettings,
                ...settingsData,
            };
            // Save to file
            const savedSettings = await SettingsStorage.write(updatedSettings);
            console.log('Settings saved successfully to file');
            return savedSettings;
        }
        catch (error) {
            console.error('Error saving settings:', error);
            throw new Error('Failed to save settings');
        }
    }
    /**
     * Check if Twilio settings are configured
     */
    static async hasTwilioSettings() {
        try {
            const settings = await SettingsStorage.read();
            return !!(settings?.twilioAccountSid &&
                settings?.twilioAuthToken &&
                settings?.twilioPhoneNumber);
        }
        catch (error) {
            console.error('Error checking Twilio settings:', error);
            return false;
        }
    }
    /**
     * Check if SendGrid settings are configured
     */
    static async hasSendGridSettings() {
        try {
            const settings = await SettingsStorage.read();
            return !!(settings?.sendGridApiKey &&
                settings?.sendGridFromEmail);
        }
        catch (error) {
            console.error('Error checking SendGrid settings:', error);
            return false;
        }
    }
}
//# sourceMappingURL=settingsService.js.map