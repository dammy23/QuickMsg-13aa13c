export interface TwilioConfig {
    accountSid: string;
    authToken: string;
    fromPhoneNumber: string;
}
export interface SendSmsParams {
    to: string;
    body: string;
}
export declare class TwilioService {
    /**
     * Send SMS using Twilio API
     */
    static sendSms(config: TwilioConfig, params: SendSmsParams): Promise<{
        success: boolean;
        messageSid?: string;
        error?: string;
    }>;
    /**
     * Validate Twilio credentials
     */
    static validateConfig(config: TwilioConfig): {
        valid: boolean;
        error?: string;
    };
}
//# sourceMappingURL=twilio.d.ts.map