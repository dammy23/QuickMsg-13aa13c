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
// Response: { settings: Settings }
export const getSettings = async () => {
  try {
    const response = await api.get('/api/settings');
    return response.data;
  } catch (error: unknown) {
    console.error(error);
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    throw new Error(err?.response?.data?.error || err?.message || 'Failed to get settings');
  }
};

// Description: Save settings
// Endpoint: POST /api/settings
// Request: { twilioAccountSid: string, twilioAuthToken: string, twilioPhoneNumber: string, sendgridApiKey: string, fromEmail: string }
// Response: { success: boolean, message: string, settings: Settings }
export const saveSettings = async (settings: Settings) => {
  try {
    const response = await api.post('/api/settings', {
      twilioAccountSid: settings.twilioAccountSid,
      twilioAuthToken: settings.twilioAuthToken,
      twilioPhoneNumber: settings.twilioPhoneNumber,
      sendGridApiKey: settings.sendgridApiKey,
      sendGridFromEmail: settings.fromEmail,
    });
    return response.data;
  } catch (error: unknown) {
    console.error(error);
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    throw new Error(err?.response?.data?.error || err?.message || 'Failed to save settings');
  }
};