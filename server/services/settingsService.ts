import { SettingsStorage, ISettingsData } from '../config/settingsStorage';

export class SettingsService {
  /**
   * Get global settings from file
   */
  static async getSettings(): Promise<ISettingsData | null> {
    try {
      console.log('Fetching global settings from file');
      const settings = await SettingsStorage.read();

      if (!settings) {
        console.log('No settings found');
        return null;
      }

      console.log('Settings retrieved successfully');
      return settings;
    } catch (error) {
      console.error('Error fetching settings:', error);
      throw new Error('Failed to fetch settings');
    }
  }

  /**
   * Create or update global settings in file
   */
  static async saveSettings(
    settingsData: {
      twilioAccountSid?: string;
      twilioAuthToken?: string;
      twilioPhoneNumber?: string;
      sendGridApiKey?: string;
      sendGridFromEmail?: string;
    }
  ): Promise<ISettingsData> {
    try {
      console.log('SettingsService.saveSettings - Received data:', {
        twilioAccountSid: settingsData.twilioAccountSid ? 'present' : 'missing',
        twilioAuthToken: settingsData.twilioAuthToken ? 'present' : 'missing',
        twilioPhoneNumber: settingsData.twilioPhoneNumber || 'missing',
        sendGridApiKey: settingsData.sendGridApiKey ? 'present' : 'missing',
        sendGridFromEmail: settingsData.sendGridFromEmail || 'missing',
      });

      // Read existing settings
      const existingSettings = await SettingsStorage.read();

      // Merge with new data
      const updatedSettings: ISettingsData = {
        ...existingSettings,
        ...settingsData,
      };

      console.log('Merged settings before saving:', {
        sendGridApiKey: updatedSettings.sendGridApiKey ? 'present' : 'missing',
        sendGridFromEmail: updatedSettings.sendGridFromEmail || 'missing',
      });

      // Save to file
      const savedSettings = await SettingsStorage.write(updatedSettings);

      console.log('Settings saved successfully to file:', {
        sendGridApiKey: savedSettings.sendGridApiKey ? 'present' : 'missing',
        sendGridFromEmail: savedSettings.sendGridFromEmail || 'missing',
      });

      return savedSettings;
    } catch (error) {
      console.error('Error saving settings:', error);
      throw new Error('Failed to save settings');
    }
  }

  /**
   * Check if Twilio settings are configured
   */
  static async hasTwilioSettings(): Promise<boolean> {
    try {
      const settings = await SettingsStorage.read();
      return !!(
        settings?.twilioAccountSid &&
        settings?.twilioAuthToken &&
        settings?.twilioPhoneNumber
      );
    } catch (error) {
      console.error('Error checking Twilio settings:', error);
      return false;
    }
  }

  /**
   * Check if SendGrid settings are configured
   */
  static async hasSendGridSettings(): Promise<boolean> {
    try {
      const settings = await SettingsStorage.read();
      return !!(
        settings?.sendGridApiKey &&
        settings?.sendGridFromEmail
      );
    } catch (error) {
      console.error('Error checking SendGrid settings:', error);
      return false;
    }
  }
}
