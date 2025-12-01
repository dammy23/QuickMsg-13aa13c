import api from './api';

export interface SendSmsRequest {
  phoneNumber: string | string[];
  message: string;
}

export interface BulkSmsResponse {
  success: boolean;
  message: string;
  messageSid?: string;
  results?: Array<{
    phoneNumber: string;
    success: boolean;
    messageSid?: string;
    error?: string;
  }>;
  successCount?: number;
  failureCount?: number;
  totalCount?: number;
}

// Description: Send SMS to single or multiple recipients
// Endpoint: POST /api/sms/send
// Request: { phoneNumber: string | string[], message: string }
// Response: { success: boolean, message: string, messageSid?: string, results?: Array, successCount?: number, failureCount?: number, totalCount?: number }
export const sendSms = async (data: SendSmsRequest): Promise<BulkSmsResponse> => {
  try {
    const response = await api.post('/api/sms/send', {
      phoneNumber: data.phoneNumber,
      message: data.message,
    });
    return response.data;
  } catch (error: unknown) {
    console.error(error);
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    throw new Error(err?.response?.data?.error || err?.message || 'Failed to send SMS');
  }
};