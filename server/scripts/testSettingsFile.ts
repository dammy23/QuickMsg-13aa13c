import dotenv from 'dotenv';
import { SettingsStorage } from '../config/settingsStorage';

// Load environment variables
dotenv.config({ path: '../.env' });

async function testSettingsFile() {
  try {
    console.log('=== Testing File-Based Settings Storage ===\n');

    // Test 1: Check if settings file exists
    console.log('Test 1: Checking if settings file exists...');
    const exists = await SettingsStorage.exists();
    console.log(`Settings file exists: ${exists}\n`);

    // Test 2: Read settings (should be null if not exists)
    console.log('Test 2: Reading settings...');
    let settings = await SettingsStorage.read();
    console.log('Current settings:', JSON.stringify(settings, null, 2));
    console.log();

    // Test 3: Write new settings
    console.log('Test 3: Writing test settings...');
    const testSettings = {
      twilioAccountSid: 'TEST_SID_123',
      twilioAuthToken: 'TEST_TOKEN_456',
      twilioPhoneNumber: '+1234567890',
      sendGridApiKey: 'TEST_SENDGRID_KEY',
      sendGridFromEmail: 'test@example.com',
    };
    const savedSettings = await SettingsStorage.write(testSettings);
    console.log('Settings saved:', JSON.stringify(savedSettings, null, 2));
    console.log();

    // Test 4: Read settings again
    console.log('Test 4: Reading settings after save...');
    settings = await SettingsStorage.read();
    console.log('Settings read:', JSON.stringify(settings, null, 2));
    console.log();

    // Test 5: Update settings (partial)
    console.log('Test 5: Updating settings (partial)...');
    const updatedSettings = await SettingsStorage.write({
      ...settings,
      twilioAccountSid: 'UPDATED_SID_789',
    });
    console.log('Settings updated:', JSON.stringify(updatedSettings, null, 2));
    console.log();

    // Test 6: Verify the update
    console.log('Test 6: Verifying update...');
    settings = await SettingsStorage.read();
    console.log('Final settings:', JSON.stringify(settings, null, 2));
    console.log();

    // Test 7: Check timestamps
    console.log('Test 7: Checking timestamps...');
    console.log(`Created at: ${settings?.createdAt}`);
    console.log(`Updated at: ${settings?.updatedAt}`);
    console.log();

    console.log('✓ All tests completed successfully!');
    console.log('\nNote: The test settings file was created at server/data/settings.json');
    console.log('You can delete it with: npm run cleanup:settings');

    process.exit(0);
  } catch (error) {
    console.error('✗ Test failed:', error);
    process.exit(1);
  }
}

testSettingsFile();
