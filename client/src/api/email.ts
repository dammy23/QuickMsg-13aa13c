import api from './api';

export interface SendEmailRequest {
  to: string | string[];
  subject: string;
  message: string;
}

export interface BulkEmailResponse {
  success: boolean;
  message: string;
  messageId?: string;
  results?: Array<{
    email: string;
    success: boolean;
    messageId?: string;
    error?: string;
  }>;
  successCount?: number;
  failureCount?: number;
  totalCount?: number;
}

// Description: Send Email to single or multiple recipients
// Endpoint: POST /api/email/send
// Request: { to: string | string[], subject: string, message: string }
// Response: { success: boolean, message: string, messageId?: string, results?: Array, successCount?: number, failureCount?: number, totalCount?: number }
export const sendEmail = async (data: SendEmailRequest): Promise<BulkEmailResponse> => {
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