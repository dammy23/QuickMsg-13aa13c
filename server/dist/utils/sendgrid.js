import axios from 'axios';
export class SendGridService {
    /**
     * Send email using SendGrid API
     */
    static async sendEmail(config, params) {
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
        }
        catch (error) {
            console.error('SendGrid email error:', error.response?.data || error.message);
            let errorMessage = 'Failed to send email';
            if (error.response?.data) {
                const sendGridError = error.response.data;
                if (sendGridError.errors && sendGridError.errors.length > 0) {
                    errorMessage = sendGridError.errors[0].message || errorMessage;
                }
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
     * Validate SendGrid configuration
     */
    static validateConfig(config) {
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
//# sourceMappingURL=sendgrid.js.map