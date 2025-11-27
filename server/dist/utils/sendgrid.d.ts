export interface SendGridConfig {
    apiKey: string;
    fromEmail: string;
}
export interface SendEmailParams {
    to: string;
    subject: string;
    body: string;
}
export declare class SendGridService {
    /**
     * Send email using SendGrid API
     */
    static sendEmail(config: SendGridConfig, params: SendEmailParams): Promise<{
        success: boolean;
        messageId?: string;
        error?: string;
    }>;
    /**
     * Validate SendGrid configuration
     */
    static validateConfig(config: SendGridConfig): {
        valid: boolean;
        error?: string;
    };
}
//# sourceMappingURL=sendgrid.d.ts.map