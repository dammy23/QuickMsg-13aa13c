import express from 'express';
import { SettingsService } from '../services/settingsService';
import { TwilioService } from '../utils/twilio';

const router = express.Router();

// Description: Send SMS message to single or multiple recipients
// Endpoint: POST /api/sms/send
// Request: { phoneNumber: string | string[], message: string }
// Response: { success: boolean, message: string, messageSid?: string, results?: Array, successCount?: number, failureCount?: number }
router.post('/send', async (req, res) => {
  try {
    console.log('POST /api/sms/send');

    const { phoneNumber, message } = req.body;

    // Validation
    if (!phoneNumber || !message) {
      return res.status(400).json({
        error: 'Phone number and message are required',
      });
    }

    if (message.trim().length === 0) {
      return res.status(400).json({
        error: 'Message cannot be empty',
      });
    }

    if (message.length > 1600) {
      return res.status(400).json({
        error: 'Message is too long (maximum 1600 characters)',
      });
    }

    // Get global settings
    const settings = await SettingsService.getSettings();

    if (!settings || !settings.twilioAccountSid || !settings.twilioAuthToken || !settings.twilioPhoneNumber) {
      return res.status(400).json({
        error: 'Please configure your Twilio settings first',
      });
    }

    // Validate Twilio configuration
    const configValidation = TwilioService.validateConfig({
      accountSid: settings.twilioAccountSid,
      authToken: settings.twilioAuthToken,
      fromPhoneNumber: settings.twilioPhoneNumber,
    });

    if (!configValidation.valid) {
      return res.status(400).json({
        error: configValidation.error,
      });
    }

    const twilioConfig = {
      accountSid: settings.twilioAccountSid,
      authToken: settings.twilioAuthToken,
      fromPhoneNumber: settings.twilioPhoneNumber,
    };

    // Check if phoneNumber is an array (multiple recipients)
    if (Array.isArray(phoneNumber)) {
      // Validate all phone numbers
      const invalidNumbers = phoneNumber.filter(num => !num.startsWith('+'));
      if (invalidNumbers.length > 0) {
        return res.status(400).json({
          error: `Invalid phone numbers (must be in E.164 format): ${invalidNumbers.join(', ')}`,
        });
      }

      if (phoneNumber.length === 0) {
        return res.status(400).json({
          error: 'At least one phone number is required',
        });
      }

      console.log(`Sending SMS to ${phoneNumber.length} recipients`);

      // Send SMS to multiple recipients
      const result = await TwilioService.sendBulkSms(
        twilioConfig,
        phoneNumber,
        message
      );

      console.log(`Bulk SMS completed: ${result.successCount} succeeded, ${result.failureCount} failed`);

      if (result.successCount === 0) {
        return res.status(400).json({
          error: 'Failed to send SMS to any recipients',
          results: result.results,
        });
      }

      res.status(200).json({
        success: true,
        message: `SMS sent to ${result.successCount} out of ${result.totalCount} recipients`,
        results: result.results,
        successCount: result.successCount,
        failureCount: result.failureCount,
        totalCount: result.totalCount,
      });
    } else {
      // Single recipient
      if (!phoneNumber.startsWith('+')) {
        return res.status(400).json({
          error: 'Phone number must be in E.164 format (e.g., +1234567890)',
        });
      }

      // Send SMS to single recipient
      const result = await TwilioService.sendSms(
        twilioConfig,
        {
          to: phoneNumber,
          body: message,
        }
      );

      if (!result.success) {
        console.error('Failed to send SMS:', result.error);
        return res.status(400).json({
          error: result.error || 'Failed to send SMS',
        });
      }

      console.log('SMS sent successfully');

      res.status(200).json({
        success: true,
        message: `SMS sent successfully to ${phoneNumber}`,
        messageSid: result.messageSid,
      });
    }
  } catch (error: unknown) {
    console.error('Error sending SMS:', error);
    const message = error instanceof Error ? error.message : 'Failed to send SMS';
    res.status(500).json({
      error: message,
    });
  }
});

export default router;
