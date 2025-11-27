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
    // Transform backend field names to frontend field names
    const backendSettings = response.data.settings;
    return {
      settings: {
        twilioAccountSid: backendSettings.twilioAccountSid || '',
        twilioAuthToken: backendSettings.twilioAuthToken || '',
        twilioPhoneNumber: backendSettings.twilioPhoneNumber || '',
        sendgridApiKey: backendSettings.sendGridApiKey || '',
        fromEmail: backendSettings.sendGridFromEmail || '',
      }
    };
  } catch (error: unknown) {
    console.error(error);
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    throw new Error(err?.response?.data?.error || err?.message || 'Failed to get settings');
  }
};

// Description: Save settings
// Endpoint: POST /api/settings
// Request: { twilioAccountSid: string, twilioAuthToken: string, twilioPhoneNumber: string, sendGridApiKey: string, sendGridFromEmail: string }
// Response: { success: boolean, message: string, settings: Settings }
export const saveSettings = async (settings: Settings) => {
  try {
    console.log('Saving settings with frontend field names:', {
      sendgridApiKey: settings.sendgridApiKey ? '***' : '',
      fromEmail: settings.fromEmail
    });

    // Transform frontend field names to backend field names
    const payload = {
      twilioAccountSid: settings.twilioAccountSid,
      twilioAuthToken: settings.twilioAuthToken,
      twilioPhoneNumber: settings.twilioPhoneNumber,
      sendGridApiKey: settings.sendgridApiKey,
      sendGridFromEmail: settings.fromEmail,
    };

    console.log('Transformed to backend field names:', {
      sendGridApiKey: payload.sendGridApiKey ? '***' : '',
      sendGridFromEmail: payload.sendGridFromEmail
    });

    const response = await api.post('/api/settings', payload);
    return response.data;
  } catch (error: unknown) {
    console.error(error);
    const err = error as { response?: { data?: { error?: string } }; message?: string };
    throw new Error(err?.response?.data?.error || err?.message || 'Failed to save settings');
  }
};