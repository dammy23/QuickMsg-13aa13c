import axios from 'axios';

/**
 * Script to test all API endpoints
 * This script performs comprehensive testing of the QuickMsg API
 */

const BASE_URL = 'http://localhost:3000';
const TEST_EMAIL = `test-${Date.now()}@example.com`;
const TEST_PASSWORD = 'TestPassword123!';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  duration: number;
}

const results: TestResult[] = [];

function logTest(name: string, passed: boolean, message: string, duration: number) {
  results.push({ name, passed, message, duration });
  const icon = passed ? '✓' : '✗';
  const color = passed ? '\x1b[32m' : '\x1b[31m';
  console.log(`${color}${icon}\x1b[0m ${name} (${duration}ms)`);
  if (!passed) {
    console.log(`  Error: ${message}`);
  }
}

async function testEndpoint(name: string, testFn: () => Promise<void>) {
  const startTime = Date.now();
  try {
    await testFn();
    const duration = Date.now() - startTime;
    logTest(name, true, 'Success', duration);
    return true;
  } catch (error) {
    const duration = Date.now() - startTime;
    const message = error instanceof Error ? error.message : String(error);
    logTest(name, false, message, duration);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Starting API Endpoint Tests\n');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Test Email: ${TEST_EMAIL}\n`);

  let accessToken = '';
  let refreshToken = '';

  // Test 1: Health Check
  await testEndpoint('Health Check (GET /ping)', async () => {
    const response = await axios.get(`${BASE_URL}/ping`);
    if (response.data !== 'pong') {
      throw new Error('Invalid health check response');
    }
  });

  // Test 2: Register User
  await testEndpoint('Register User (POST /api/auth/register)', async () => {
    const response = await axios.post(`${BASE_URL}/api/auth/register`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });
    if (!response.data.accessToken) {
      throw new Error('No access token received');
    }
    accessToken = response.data.accessToken;
  });

  // Test 3: Login User
  await testEndpoint('Login User (POST /api/auth/login)', async () => {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });
    if (!response.data.accessToken || !response.data.refreshToken) {
      throw new Error('No tokens received');
    }
    accessToken = response.data.accessToken;
    refreshToken = response.data.refreshToken;
  });

  // Test 4: Get User Profile
  await testEndpoint('Get User Profile (GET /api/auth/me)', async () => {
    const response = await axios.get(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.data.email !== TEST_EMAIL) {
      throw new Error('Invalid user profile data');
    }
  });

  // Test 5: Refresh Token
  await testEndpoint('Refresh Token (POST /api/auth/refresh)', async () => {
    const response = await axios.post(`${BASE_URL}/api/auth/refresh`, {
      refreshToken: refreshToken,
    });
    if (!response.data.accessToken) {
      throw new Error('No new access token received');
    }
    accessToken = response.data.accessToken;
  });

  // Test 6: Get Settings (without configuration)
  await testEndpoint('Get Settings - Empty (GET /api/settings)', async () => {
    const response = await axios.get(`${BASE_URL}/api/settings`);
    // Settings may be empty initially, which is fine
    if (typeof response.data !== 'object') {
      throw new Error('Invalid settings response format');
    }
  });

  // Test 7: Save Settings
  await testEndpoint('Save Settings (POST /api/settings)', async () => {
    const response = await axios.post(`${BASE_URL}/api/settings`, {
      twilioAccountSid: 'TEST_ACCOUNT_SID',
      twilioAuthToken: 'TEST_AUTH_TOKEN',
      twilioFromPhone: '+1234567890',
      sendgridApiKey: 'TEST_SENDGRID_KEY',
      sendgridFromEmail: 'test@example.com',
    });
    if (response.data.message !== 'Settings saved successfully') {
      throw new Error('Settings save failed');
    }
  });

  // Test 8: Get Settings (with configuration)
  await testEndpoint('Get Settings - Configured (GET /api/settings)', async () => {
    const response = await axios.get(`${BASE_URL}/api/settings`);
    if (!response.data.twilioAccountSid || response.data.twilioAccountSid !== 'TEST_ACCOUNT_SID') {
      throw new Error('Settings not properly saved or retrieved');
    }
  });

  // Test 9: Send SMS (will fail without valid Twilio credentials)
  await testEndpoint('Send SMS - Invalid Credentials (POST /api/sms/send)', async () => {
    try {
      await axios.post(`${BASE_URL}/api/sms/send`, {
        toPhone: '+1234567890',
        message: 'Test message from API test script',
      });
      // If it succeeds with test credentials, that's unexpected but okay
    } catch (error) {
      // Expected to fail with test credentials
      if (axios.isAxiosError(error) && error.response?.status === 500) {
        // This is expected with invalid test credentials
        return;
      }
      throw error;
    }
  });

  // Test 10: Send Email (will fail without valid SendGrid credentials)
  await testEndpoint('Send Email - Invalid Credentials (POST /api/email/send)', async () => {
    try {
      await axios.post(`${BASE_URL}/api/email/send`, {
        toEmail: 'recipient@example.com',
        subject: 'Test Email',
        message: 'This is a test email from API test script',
      });
      // If it succeeds with test credentials, that's unexpected but okay
    } catch (error) {
      // Expected to fail with test credentials
      if (axios.isAxiosError(error) && error.response?.status === 500) {
        // This is expected with invalid test credentials
        return;
      }
      throw error;
    }
  });

  // Test 11: Logout
  await testEndpoint('Logout User (POST /api/auth/logout)', async () => {
    const response = await axios.post(
      `${BASE_URL}/api/auth/logout`,
      {},
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    if (response.data.message !== 'Logged out successfully') {
      throw new Error('Logout failed');
    }
  });

  // Test 12: Access Protected Route After Logout (should fail)
  await testEndpoint('Access Protected Route After Logout (GET /api/auth/me)', async () => {
    try {
      await axios.get(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      throw new Error('Should not be able to access protected route after logout');
    } catch (error) {
      // Expected to fail
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return; // This is the expected behavior
      }
      throw error;
    }
  });

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Test Summary');
  console.log('='.repeat(60));

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  const total = results.length;
  const totalTime = results.reduce((sum, r) => sum + r.duration, 0);

  console.log(`Total Tests: ${total}`);
  console.log(`\x1b[32mPassed: ${passed}\x1b[0m`);
  console.log(`\x1b[31mFailed: ${failed}\x1b[0m`);
  console.log(`Total Time: ${totalTime}ms`);

  if (failed > 0) {
    console.log('\n❌ Failed Tests:');
    results
      .filter((r) => !r.passed)
      .forEach((r) => {
        console.log(`   - ${r.name}`);
        console.log(`     ${r.message}`);
      });
  }

  console.log('\n' + '='.repeat(60));

  if (failed === 0) {
    console.log('✅ All tests passed!');
    process.exit(0);
  } else {
    console.log('⚠️  Some tests failed. Check the output above for details.');
    process.exit(1);
  }
}

// Check if server is running before starting tests
async function checkServerHealth() {
  try {
    await axios.get(`${BASE_URL}/ping`, { timeout: 3000 });
    return true;
  } catch (error) {
    console.error('❌ Server is not responding at', BASE_URL);
    console.error('   Please ensure the server is running on port 3000');
    console.error('   Run: npm run start');
    return false;
  }
}

async function main() {
  console.log('Checking server health...\n');
  const isHealthy = await checkServerHealth();

  if (!isHealthy) {
    process.exit(1);
  }

  await runTests();
}

main();
