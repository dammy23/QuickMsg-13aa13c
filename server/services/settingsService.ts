import { Settings, ISettings } from '../models/Settings';

export class SettingsService {
  /**
   * Get global settings (there's only one settings document)
   */
  static async getSettings(): Promise<ISettings | null> {
    try {
      console.log('Fetching global settings');
      const settings = await Settings.findOne({});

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
   * Create or update global settings
   */
  static async saveSettings(
    settingsData: {
      twilioAccountSid?: string;
      twilioAuthToken?: string;
      twilioPhoneNumber?: string;
      sendGridApiKey?: string;
      sendGridFromEmail?: string;
    }
  ): Promise<ISettings> {
    try {
      console.log('Saving global settings');

      // Find the first (and only) settings document, or create one
      let settings = await Settings.findOne({});

      if (settings) {
        // Update existing settings
        Object.assign(settings, settingsData);
        await settings.save();
      } else {
        // Create new settings
        settings = await Settings.create(settingsData);
      }

      console.log('Settings saved successfully');
      return settings;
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
      const settings = await Settings.findOne({});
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
      const settings = await Settings.findOne({});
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
