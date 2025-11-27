import api from './api';

export interface SendSmsRequest {
  to: string;
  message: string;
}

// Description: Send SMS
// Endpoint: POST /api/sms/send
// Request: { to: string, message: string }
// Response: { success: boolean, message: string }
export const sendSms = async (data: SendSmsRequest) => {
  console.log('Sending SMS:', data);
  // Mocking the response
  return new Promise<{ success: boolean; message: string }>((resolve, reject) => {
    setTimeout(() => {
      // Simulate success
      if (data.to && data.message) {
        resolve({
          success: true,
          message: `SMS sent successfully to ${data.to}`,
        });
      } else {
        reject(new Error('Invalid phone number or message'));
      }
    }, 1500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   const response = await api.post('/api/sms/send', data);
  //   return response.data;
  // } catch (error: any) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};