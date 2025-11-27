import api from './api';

export interface SendEmailRequest {
  to: string;
  subject: string;
  message: string;
}

// Description: Send Email
// Endpoint: POST /api/email/send
// Request: { to: string, subject: string, message: string }
// Response: { success: boolean, message: string, messageId?: string }
export const sendEmail = async (data: SendEmailRequest) => {
  try {
    const response = await api.post('/api/email/send', {
      to: data.to,
      subject: data.subject,
      message: data.message,
    });
    return response.data;
  } catch (error: unknown) {
    console.error(error);
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    throw new Error(err?.response?.data?.error || err?.message || 'Failed to send email');
  }
};