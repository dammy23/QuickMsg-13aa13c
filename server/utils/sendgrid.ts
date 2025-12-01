import axios from 'axios';

export interface SendGridConfig {
  apiKey: string;
  fromEmail: string;
}

export interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface BulkEmailResult {
  success: boolean;
  results: Array<{
    email: string;
    success: boolean;
    messageId?: string;
    error?: string;
  }>;
  successCount: number;
  failureCount: number;
  totalCount: number;
}

export class SendGridService {
  /**
   * Send email using SendGrid API
   */
  static async sendEmail(
    config: SendGridConfig,
    params: SendEmailParams
  ): Promise<SendEmailResult> {
    try {
      console.log(`Sending email to ${params.to} via SendGrid`);

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(params.to)) {
        throw new Error('Invalid recipient email address');
      }

      if (!params.subject || params.subject.trim().length === 0) {
        throw new Error('Email subject cannot be empty');
      }

      if (!params.body || params.body.trim().length === 0) {
        throw new Error('Email body cannot be empty');
      }

      const url = 'https://api.sendgrid.com/v3/mail/send';

      const payload = {
        personalizations: [
          {
            to: [{ email: params.to }],
            subject: params.subject,
          },
        ],
        from: { email: config.fromEmail },
        content: [
          {
            type: 'text/plain',
            value: params.body,
          },
        ],
      };

      const response = await axios.post(url, payload, {
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      // SendGrid returns 202 on success
      if (response.status === 202) {
        const messageId = response.headers['x-message-id'];
        console.log(`Email sent successfully. Message ID: ${messageId}`);

        return {
          success: true,
          messageId,
        };
      }

      throw new Error('Unexpected response from SendGrid');
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          data?: {
            errors?: Array<{ message?: string }>
          }
        };
        message?: string
      };
      console.error('SendGrid email error:', axiosError.response?.data || axiosError.message);

      let errorMessage = 'Failed to send email';

      if (axiosError.response?.data) {
        const sendGridError = axiosError.response.data;
        if (sendGridError.errors && sendGridError.errors.length > 0) {
          errorMessage = sendGridError.errors[0].message || errorMessage;
        }
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Send email to multiple recipients
   */
  static async sendBulkEmail(
    config: SendGridConfig,
    emails: string[],
    subject: string,
    body: string
  ): Promise<BulkEmailResult> {
    console.log(`Sending email to ${emails.length} recipients`);

    const results: Array<{
      email: string;
      success: boolean;
      messageId?: string;
      error?: string;
    }> = [];

    let successCount = 0;
    let failureCount = 0;

    // Send to each recipient
    for (const email of emails) {
      const result = await this.sendEmail(config, {
        to: email,
        subject,
        body,
      });

      results.push({
        email,
        success: result.success,
        messageId: result.messageId,
        error: result.error,
      });

      if (result.success) {
        successCount++;
      } else {
        failureCount++;
      }
    }

    console.log(`Bulk email completed: ${successCount} succeeded, ${failureCount} failed out of ${emails.length} total`);

    return {
      success: successCount > 0,
      results,
      successCount,
      failureCount,
      totalCount: emails.length,
    };
  }

  /**
   * Validate SendGrid configuration
   */
  static validateConfig(config: SendGridConfig): { valid: boolean; error?: string } {
    if (!config.apiKey || !config.fromEmail) {
      return {
        valid: false,
        error: 'Missing SendGrid configuration. Please configure settings first.',
      };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(config.fromEmail)) {
      return {
        valid: false,
        error: 'Invalid from email address format',
      };
    }

    return { valid: true };
  }
}
