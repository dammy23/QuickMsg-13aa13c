import axios from 'axios';

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  fromPhoneNumber: string;
}

export interface SendSmsParams {
  to: string;
  body: string;
}

export interface SendSmsResult {
  success: boolean;
  messageSid?: string;
  error?: string;
}

export interface BulkSmsResult {
  success: boolean;
  results: Array<{
    phoneNumber: string;
    success: boolean;
    messageSid?: string;
    error?: string;
  }>;
  successCount: number;
  failureCount: number;
  totalCount: number;
}

export class TwilioService {
  /**
   * Send SMS using Twilio API
   */
  static async sendSms(
    config: TwilioConfig,
    params: SendSmsParams
  ): Promise<SendSmsResult> {
    try {
      console.log(`Sending SMS to ${params.to} via Twilio`);

      // Validate phone number format (E.164)
      if (!params.to.startsWith('+')) {
        throw new Error('Phone number must be in E.164 format (e.g., +1234567890)');
      }

      if (!params.body || params.body.trim().length === 0) {
        throw new Error('Message body cannot be empty');
      }

      const url = `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`;

      const response = await axios.post(
        url,
        new URLSearchParams({
          To: params.to,
          From: config.fromPhoneNumber,
          Body: params.body,
        }),
        {
          auth: {
            username: config.accountSid,
            password: config.authToken,
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      console.log(`SMS sent successfully. SID: ${response.data.sid}`);

      return {
        success: true,
        messageSid: response.data.sid,
      };
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string; error_message?: string } }; message?: string };
      console.error('Twilio SMS error:', axiosError.response?.data || axiosError.message);

      let errorMessage = 'Failed to send SMS';

      if (axiosError.response?.data) {
        const twilioError = axiosError.response.data;
        errorMessage = twilioError.message || twilioError.error_message || errorMessage;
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
   * Send SMS to multiple recipients
   */
  static async sendBulkSms(
    config: TwilioConfig,
    phoneNumbers: string[],
    message: string
  ): Promise<BulkSmsResult> {
    console.log(`Sending SMS to ${phoneNumbers.length} recipients`);

    const results: Array<{
      phoneNumber: string;
      success: boolean;
      messageSid?: string;
      error?: string;
    }> = [];

    let successCount = 0;
    let failureCount = 0;

    // Send to each recipient
    for (const phoneNumber of phoneNumbers) {
      const result = await this.sendSms(config, {
        to: phoneNumber,
        body: message,
      });

      results.push({
        phoneNumber,
        success: result.success,
        messageSid: result.messageSid,
        error: result.error,
      });

      if (result.success) {
        successCount++;
      } else {
        failureCount++;
      }
    }

    console.log(`Bulk SMS completed: ${successCount} succeeded, ${failureCount} failed out of ${phoneNumbers.length} total`);

    return {
      success: successCount > 0,
      results,
      successCount,
      failureCount,
      totalCount: phoneNumbers.length,
    };
  }

  /**
   * Validate Twilio credentials
   */
  static validateConfig(config: TwilioConfig): { valid: boolean; error?: string } {
    if (!config.accountSid || !config.authToken || !config.fromPhoneNumber) {
      return {
        valid: false,
        error: 'Missing Twilio configuration. Please configure settings first.',
      };
    }

    if (!config.fromPhoneNumber.startsWith('+')) {
      return {
        valid: false,
        error: 'Twilio phone number must be in E.164 format (e.g., +1234567890)',
      };
    }

    return { valid: true };
  }
}
