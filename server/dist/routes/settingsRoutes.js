import express from 'express';
import { SettingsService } from '../services/settingsService';
const router = express.Router();
// Description: Get global settings
// Endpoint: GET /api/settings
// Request: {}
// Response: { settings: { twilioAccountSid: string, twilioAuthToken: string, twilioPhoneNumber: string, sendGridApiKey: string, sendGridFromEmail: string } }
router.get('/', async (req, res) => {
    try {
        console.log('GET /api/settings');
        const settings = await SettingsService.getSettings();
        if (!settings) {
            console.log('No settings found, returning empty settings');
            return res.status(200).json({
                settings: {
                    twilioAccountSid: '',
                    twilioAuthToken: '',
                    twilioPhoneNumber: '',
                    sendGridApiKey: '',
                    sendGridFromEmail: '',
                },
            });
        }
        res.status(200).json({
            settings: {
                twilioAccountSid: settings.twilioAccountSid || '',
                twilioAuthToken: settings.twilioAuthToken || '',
                twilioPhoneNumber: settings.twilioPhoneNumber || '',
                sendGridApiKey: settings.sendGridApiKey || '',
                sendGridFromEmail: settings.sendGridFromEmail || '',
            },
        });
    }
    catch (error) {
        console.error('Error fetching settings:', error);
        const message = error instanceof Error ? error.message : 'Failed to fetch settings';
        res.status(500).json({ error: message });
    }
});
// Description: Save global settings
// Endpoint: POST /api/settings
// Request: { twilioAccountSid?: string, twilioAuthToken?: string, twilioPhoneNumber?: string, sendGridApiKey?: string, sendGridFromEmail?: string }
// Response: { success: boolean, message: string, settings: object }
router.post('/', async (req, res) => {
    try {
        console.log('POST /api/settings');
        const { twilioAccountSid, twilioAuthToken, twilioPhoneNumber, sendGridApiKey, sendGridFromEmail, } = req.body;
        // Validation
        if (twilioPhoneNumber && !twilioPhoneNumber.startsWith('+')) {
            return res.status(400).json({
                error: 'Phone number must be in E.164 format (e.g., +1234567890)',
            });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (sendGridFromEmail && !emailRegex.test(sendGridFromEmail)) {
            return res.status(400).json({
                error: 'Invalid email format',
            });
        }
        const settings = await SettingsService.saveSettings({
            twilioAccountSid,
            twilioAuthToken,
            twilioPhoneNumber,
            sendGridApiKey,
            sendGridFromEmail,
        });
        console.log('Settings saved successfully');
        res.status(200).json({
            success: true,
            message: 'Settings saved successfully',
            settings: {
                twilioAccountSid: settings.twilioAccountSid || '',
                twilioAuthToken: settings.twilioAuthToken || '',
                twilioPhoneNumber: settings.twilioPhoneNumber || '',
                sendGridApiKey: settings.sendGridApiKey || '',
                sendGridFromEmail: settings.sendGridFromEmail || '',
            },
        });
    }
    catch (error) {
        console.error('Error saving settings:', error);
        const message = error instanceof Error ? error.message : 'Failed to save settings';
        res.status(500).json({ error: message });
    }
});
export default router;
//# sourceMappingURL=settingsRoutes.js.map