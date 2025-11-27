import express from 'express';
import { requireUser } from './middlewares/auth';
import { SettingsService } from '../services/settingsService';
import { SendGridService } from '../utils/sendgrid';

const router = express.Router();

// Description: Send email
// Endpoint: POST /api/email/send
// Request: { to: string, subject: string, message: string }
// Response: { success: boolean, message: string, messageId?: string }
router.post('/send', requireUser(), async (req, res) => {
  try {
    console.log(`POST /api/email/send - User: ${req.user._id}`);

    const { to, subject, message } = req.body;

    // Validation
    if (!to || !subject || !message) {
      return res.status(400).json({
        error: 'Recipient email, subject, and message are required',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return res.status(400).json({
        error: 'Invalid email format',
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

    // Get user settings
    const settings = await SettingsService.getSettings(req.user._id.toString());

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

    // Send email
    const result = await SendGridService.sendEmail(
      {
        apiKey: settings.sendGridApiKey,
        fromEmail: settings.sendGridFromEmail,
      },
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
  } catch (error: any) {
    console.error('Error sending email:', error);
    res.status(500).json({
      error: error.message || 'Failed to send email',
    });
  }
});

export default router;
