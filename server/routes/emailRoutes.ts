import express from 'express';
import { SettingsService } from '../services/settingsService';
import { SendGridService } from '../utils/sendgrid';

const router = express.Router();

// Description: Send email to single or multiple recipients
// Endpoint: POST /api/email/send
// Request: { to: string | string[], subject: string, message: string }
// Response: { success: boolean, message: string, messageId?: string, results?: Array, successCount?: number, failureCount?: number }
router.post('/send', async (req, res) => {
  try {
    console.log('POST /api/email/send');

    const { to, subject, message } = req.body;

    // Validation
    if (!to || !subject || !message) {
      return res.status(400).json({
        error: 'Recipient email, subject, and message are required',
      });
    }

    if (subject.trim().length === 0) {
      return res.status(400).json({
        error: 'Subject cannot be empty',
      });
    }

    if (subject.length > 200) {
      return res.status(400).json({
        error: 'Subject is too long (maximum 200 characters)',
      });
    }

    if (message.trim().length === 0) {
      return res.status(400).json({
        error: 'Message cannot be empty',
      });
    }

    // Get global settings
    const settings = await SettingsService.getSettings();

    if (!settings || !settings.sendGridApiKey || !settings.sendGridFromEmail) {
      return res.status(400).json({
        error: 'Please configure your email settings first',
      });
    }

    // Validate SendGrid configuration
    const configValidation = SendGridService.validateConfig({
      apiKey: settings.sendGridApiKey,
      fromEmail: settings.sendGridFromEmail,
    });

    if (!configValidation.valid) {
      return res.status(400).json({
        error: configValidation.error,
      });
    }

    const sendGridConfig = {
      apiKey: settings.sendGridApiKey,
      fromEmail: settings.sendGridFromEmail,
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Check if to is an array (multiple recipients)
    if (Array.isArray(to)) {
      // Validate all email addresses
      const invalidEmails = to.filter(email => !emailRegex.test(email));
      if (invalidEmails.length > 0) {
        return res.status(400).json({
          error: `Invalid email addresses: ${invalidEmails.join(', ')}`,
        });
      }

      if (to.length === 0) {
        return res.status(400).json({
          error: 'At least one email address is required',
        });
      }

      console.log(`Sending email to ${to.length} recipients`);

      // Send email to multiple recipients
      const result = await SendGridService.sendBulkEmail(
        sendGridConfig,
        to,
        subject,
        message
      );

      console.log(`Bulk email completed: ${result.successCount} succeeded, ${result.failureCount} failed`);

      if (result.successCount === 0) {
        return res.status(400).json({
          error: 'Failed to send email to any recipients',
          results: result.results,
        });
      }

      res.status(200).json({
        success: true,
        message: `Email sent to ${result.successCount} out of ${result.totalCount} recipients`,
        results: result.results,
        successCount: result.successCount,
        failureCount: result.failureCount,
        totalCount: result.totalCount,
      });
    } else {
      // Single recipient
      if (!emailRegex.test(to)) {
        return res.status(400).json({
          error: 'Invalid email format',
        });
      }

      // Send email to single recipient
      const result = await SendGridService.sendEmail(
        sendGridConfig,
        {
          to,
          subject,
          body: message,
        }
      );

      if (!result.success) {
        console.error('Failed to send email:', result.error);
        return res.status(400).json({
          error: result.error || 'Failed to send email',
        });
      }

      console.log('Email sent successfully');

      res.status(200).json({
        success: true,
        message: `Email sent successfully to ${to}`,
        messageId: result.messageId,
      });
    }
  } catch (error: unknown) {
    console.error('Error sending email:', error);
    const message = error instanceof Error ? error.message : 'Failed to send email';
    res.status(500).json({
      error: message,
    });
  }
});

export default router;
