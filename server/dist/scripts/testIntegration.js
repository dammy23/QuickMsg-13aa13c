/**
 * Test Integration Script
 *
 * This script tests the Twilio SMS and SendGrid email integrations
 * by making test API calls to validate the setup.
 */
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();
const API_BASE_URL = 'http://localhost:3000';
async function testIntegration() {
    console.log('🚀 Starting Integration Test...\n');
    try {
        // Test 1: Check if server is running
        console.log('1️⃣ Testing server health...');
        const healthResponse = await axios.get(`${API_BASE_URL}/ping`);
        console.log('✅ Server is running:', healthResponse.data);
        console.log('');
        // Test 2: Register a test user
        console.log('2️⃣ Registering test user...');
        const testEmail = `test_${Date.now()}@example.com`;
        const testPassword = 'Test123456!';
        let accessToken;
        try {
            const registerResponse = await axios.post(`${API_BASE_URL}/api/auth/register`, {
                email: testEmail,
                password: testPassword,
            });
            accessToken = registerResponse.data.accessToken;
            console.log('✅ Test user registered successfully');
            console.log('   Email:', testEmail);
            console.log('');
        }
        catch (error) {
            if (error.response?.status === 409) {
                console.log('ℹ️  User already exists, attempting login...');
                const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
                    email: testEmail,
                    password: testPassword,
                });
                accessToken = loginResponse.data.accessToken;
                console.log('✅ Logged in successfully');
                console.log('');
            }
            else {
                throw error;
            }
        }
        // Test 3: Get settings (should be empty initially)
        console.log('3️⃣ Fetching user settings...');
        const settingsResponse = await axios.get(`${API_BASE_URL}/api/settings`, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        console.log('✅ Settings retrieved:', settingsResponse.data.settings);
        console.log('');
        // Test 4: Save test settings (without actual credentials)
        console.log('4️⃣ Testing settings save endpoint...');
        const testSettings = {
            twilioAccountSid: 'test_account_sid',
            twilioAuthToken: 'test_auth_token',
            twilioPhoneNumber: '+1234567890',
            sendGridApiKey: 'test_sendgrid_api_key',
            sendGridFromEmail: 'test@example.com',
        };
        const saveResponse = await axios.post(`${API_BASE_URL}/api/settings`, testSettings, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        console.log('✅ Settings saved:', saveResponse.data.message);
        console.log('');
        // Test 5: Test SMS endpoint (will fail without real credentials)
        console.log('5️⃣ Testing SMS endpoint (expected to fail without real credentials)...');
        try {
            await axios.post(`${API_BASE_URL}/api/sms/send`, {
                phoneNumber: '+1234567890',
                message: 'Test message',
            }, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            console.log('⚠️  Unexpected: SMS sent (should have failed with test credentials)');
        }
        catch (error) {
            if (error.response?.status === 400) {
                console.log('✅ SMS endpoint working (failed as expected with invalid credentials)');
                console.log('   Error:', error.response.data.error);
            }
            else {
                throw error;
            }
        }
        console.log('');
        // Test 6: Test Email endpoint (will fail without real credentials)
        console.log('6️⃣ Testing Email endpoint (expected to fail without real credentials)...');
        try {
            await axios.post(`${API_BASE_URL}/api/email/send`, {
                to: 'test@example.com',
                subject: 'Test Subject',
                message: 'Test message body',
            }, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            console.log('⚠️  Unexpected: Email sent (should have failed with test credentials)');
        }
        catch (error) {
            if (error.response?.status === 400) {
                console.log('✅ Email endpoint working (failed as expected with invalid credentials)');
                console.log('   Error:', error.response.data.error);
            }
            else {
                throw error;
            }
        }
        console.log('');
        console.log('🎉 Integration test completed successfully!');
        console.log('');
        console.log('📋 Summary:');
        console.log('   ✅ Server health check');
        console.log('   ✅ User authentication');
        console.log('   ✅ Settings endpoints (GET/POST)');
        console.log('   ✅ SMS endpoint validation');
        console.log('   ✅ Email endpoint validation');
        console.log('');
        console.log('💡 Note: To test actual SMS/Email sending, configure real Twilio and SendGrid credentials in the settings page.');
    }
    catch (error) {
        console.error('❌ Integration test failed:');
        console.error('   Error:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
        process.exit(1);
    }
}
// Run the test
testIntegration();
//# sourceMappingURL=testIntegration.js.map