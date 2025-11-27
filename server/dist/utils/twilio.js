import axios from 'axios';
export class TwilioService {
    /**
     * Send SMS using Twilio API
     */
    static async sendSms(config, params) {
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
            const response = await axios.post(url, new URLSearchParams({
                To: params.to,
                From: config.fromPhoneNumber,
                Body: params.body,
            }), {
                auth: {
                    username: config.accountSid,
                    password: config.authToken,
                },
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            console.log(`SMS sent successfully. SID: ${response.data.sid}`);
            return {
                success: true,
                messageSid: response.data.sid,
            };
        }
        catch (error) {
            console.error('Twilio SMS error:', error.response?.data || error.message);
            let errorMessage = 'Failed to send SMS';
            if (error.response?.data) {
                const twilioError = error.response.data;
                errorMessage = twilioError.message || twilioError.error_message || errorMessage;
            }
            else if (error.message) {
                errorMessage = error.message;
            }
            return {
                success: false,
                error: errorMessage,
            };
        }
    }
    /**
     * Validate Twilio credentials
     */
    static validateConfig(config) {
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
//# sourceMappingURL=twilio.js.map