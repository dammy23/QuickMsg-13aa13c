import api from './api';

export interface Settings {
  twilioAccountSid: string;
  twilioAuthToken: string;
  twilioPhoneNumber: string;
  sendgridApiKey: string;
  fromEmail: string;
}

// Description: Get settings
// Endpoint: GET /api/settings
// Request: {}
// Response: { settings: Settings | null }
export const getSettings = async () => {
  // Mocking the response
  return new Promise<{ settings: Settings | null }>((resolve) => {
    setTimeout(() => {
      resolve({
        settings: {
          twilioAccountSid: '',
          twilioAuthToken: '',
          twilioPhoneNumber: '',
          sendgridApiKey: '',
          fromEmail: '',
        },
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   const response = await api.get('/api/settings');
  //   return response.data;
  // } catch (error: any) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Save settings
// Endpoint: POST /api/settings
// Request: { settings: Settings }
// Response: { success: boolean, message: string }
export const saveSettings = async (settings: Settings) => {
  console.log('Saving settings:', settings);
  // Mocking the response
  return new Promise<{ success: boolean; message: string }>((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'Settings saved successfully!',
      });
    }, 1000);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   const response = await api.post('/api/settings', { settings });
  //   return response.data;
  // } catch (error: any) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};