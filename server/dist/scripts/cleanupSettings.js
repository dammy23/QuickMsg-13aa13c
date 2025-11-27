import dotenv from 'dotenv';
import { SettingsStorage } from '../config/settingsStorage';
// Load environment variables
dotenv.config({ path: '../.env' });
async function cleanupSettings() {
    try {
        console.log('Starting settings cleanup...');
        // Delete settings file
        const deleted = await SettingsStorage.delete();
        if (deleted) {
            console.log('Settings file deleted successfully');
        }
        else {
            console.log('No settings file found to delete');
        }
        console.log('Settings cleanup completed successfully');
        process.exit(0);
    }
    catch (error) {
        console.error('Error during cleanup:', error);
        process.exit(1);
    }
}
cleanupSettings();
//# sourceMappingURL=cleanupSettings.js.map