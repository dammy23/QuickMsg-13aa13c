import api from './api';

export interface SendEmailRequest {
  to: string;
  subject: string;
  message: string;
}

// Description: Send Email
// Endpoint: POST /api/email/send
// Request: { to: string, subject: string, message: string }
// Response: { success: boolean, message: string }
export const sendEmail = async (data: SendEmailRequest) => {
  console.log('Sending email:', data);
  // Mocking the response
  return new Promise<{ success: boolean; message: string }>((resolve, reject) => {
    setTimeout(() => {
      // Simulate success
      if (data.to && data.subject && data.message) {
        resolve({
          success: true,
          message: `Email sent successfully to ${data.to}`,
        });
      } else {
        reject(new Error('Invalid email data'));
      }
    }, 1500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   const response = await api.post('/api/email/send', data);
  //   return response.data;
  // } catch (error: any) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};