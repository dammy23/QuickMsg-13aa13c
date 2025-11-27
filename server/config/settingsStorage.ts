import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export interface ISettingsData {
  twilioAccountSid?: string;
  twilioAuthToken?: string;
  twilioPhoneNumber?: string;
  sendGridApiKey?: string;
  sendGridFromEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

const SETTINGS_FILE_PATH = path.join(__dirname, '..', 'data', 'settings.json');

export class SettingsStorage {
  /**
   * Ensure the data directory exists
   */
  private static async ensureDataDirectory(): Promise<void> {
    const dataDir = path.dirname(SETTINGS_FILE_PATH);
    try {
      await fs.access(dataDir);
    } catch {
      console.log('Creating data directory:', dataDir);
      await fs.mkdir(dataDir, { recursive: true });
    }
  }

  /**
   * Read settings from file
   */
  static async read(): Promise<ISettingsData | null> {
    try {
      await this.ensureDataDirectory();

      try {
        const fileContent = await fs.readFile(SETTINGS_FILE_PATH, 'utf-8');
        const settings = JSON.parse(fileContent);
        console.log('Settings read from file successfully');
        return settings;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
          console.log('Settings file does not exist yet');
          return null;
        }
        throw error;
      }
    } catch (error) {
      console.error('Error reading settings file:', error);
      throw new Error('Failed to read settings file');
    }
  }

  /**
   * Write settings to file
   */
  static async write(settings: ISettingsData): Promise<ISettingsData> {
    try {
      await this.ensureDataDirectory();

      // Read existing settings to preserve timestamps
      let existingSettings: ISettingsData | null = null;
      try {
        existingSettings = await this.read();
      } catch {
        // Ignore errors, we'll create new settings
      }

      const now = new Date().toISOString();
      const updatedSettings: ISettingsData = {
        ...settings,
        createdAt: existingSettings?.createdAt || now,
        updatedAt: now,
      };

      await fs.writeFile(
        SETTINGS_FILE_PATH,
        JSON.stringify(updatedSettings, null, 2),
        'utf-8'
      );

      console.log('Settings written to file successfully');
      return updatedSettings;
    } catch (error) {
      console.error('Error writing settings file:', error);
      throw new Error('Failed to write settings file');
    }
  }

  /**
   * Delete settings file
   */
  static async delete(): Promise<boolean> {
    try {
      await fs.unlink(SETTINGS_FILE_PATH);
      console.log('Settings file deleted successfully');
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        console.log('Settings file does not exist');
        return false;
      }
      console.error('Error deleting settings file:', error);
      throw new Error('Failed to delete settings file');
    }
  }

  /**
   * Check if settings file exists
   */
  static async exists(): Promise<boolean> {
    try {
      await fs.access(SETTINGS_FILE_PATH);
      return true;
    } catch {
      return false;
    }
  }
}
