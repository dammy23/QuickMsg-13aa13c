import api from './api';

export interface SendSmsRequest {
  phoneNumber: string;
  message: string;
}

// Description: Send SMS
// Endpoint: POST /api/sms/send
// Request: { phoneNumber: string, message: string }
// Response: { success: boolean, message: string, messageSid?: string }
export const sendSms = async (data: SendSmsRequest) => {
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