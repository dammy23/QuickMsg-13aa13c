import { Settings, ISettings } from '../models/Settings';
import mongoose from 'mongoose';

export class SettingsService {
  /**
   * Get user settings by user ID
   */
  static async getSettings(userId: string): Promise<ISettings | null> {
    try {
      console.log(`Fetching settings for user: ${userId}`);
      const settings = await Settings.findOne({ userId });

      if (!settings) {
        console.log(`No settings found for user: ${userId}`);
        return null;
      }

      console.log(`Settings retrieved successfully for user: ${userId}`);
      return settings;
    } catch (error) {
      console.error(`Error fetching settings for user ${userId}:`, error);
      throw new Error('Failed to fetch settings');
    }
  }

  /**
   * Create or update user settings
   */
  static async saveSettings(
    userId: string,
    settingsData: {
      twilioAccountSid?: string;
      twilioAuthToken?: string;
      twilioPhoneNumber?: string;
      sendGridApiKey?: string;
      sendGridFromEmail?: string;
    }
  ): Promise<ISettings> {
    try {
      console.log(`Saving settings for user: ${userId}`);

      const settings = await Settings.findOneAndUpdate(
        { userId },
        {
          ...settingsData,
          userId: new mongoose.Types.ObjectId(userId)
        },
        {
          new: true,
          upsert: true,
          runValidators: true
        }
      );

      console.log(`Settings saved successfully for user: ${userId}`);
      return settings;
    } catch (error) {
      console.error(`Error saving settings for user ${userId}:`, error);
      throw new Error('Failed to save settings');
    }
  }

  /**
   * Check if user has configured Twilio settings
   */
  static async hasTwilioSettings(userId: string): Promise<boolean> {
    try {
      const settings = await Settings.findOne({ userId });
      return !!(
        settings?.twilioAccountSid &&
        settings?.twilioAuthToken &&
        settings?.twilioPhoneNumber
      );
    } catch (error) {
      console.error(`Error checking Twilio settings for user ${userId}:`, error);
      return false;
    }
  }

  /**
   * Check if user has configured SendGrid settings
   */
  static async hasSendGridSettings(userId: string): Promise<boolean> {
    try {
      const settings = await Settings.findOne({ userId });
      return !!(
        settings?.sendGridApiKey &&
        settings?.sendGridFromEmail
      );
    } catch (error) {
      console.error(`Error checking SendGrid settings for user ${userId}:`, error);
      return false;
    }
  }
}
