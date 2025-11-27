/**
 * Test script to verify settings save and load roundtrip
 * This tests that settings can be saved and then loaded correctly
 */

import { SettingsService } from '../services/settingsService.js';

async function testSettingsRoundtrip() {
  console.log('\n=== Testing Settings Save/Load Roundtrip ===\n');

  try {
    // Test data
    const testSettings = {
      twilioAccountSid: 'test_sid_123',
      twilioAuthToken: 'test_token_456',
      twilioPhoneNumber: '+15551234567',
      sendGridApiKey: 'test_sendgrid_key_789',
      sendGridFromEmail: 'test@example.com',
    };

    console.log('1. Saving test settings...');
    const savedSettings = await SettingsService.saveSettings(testSettings);
    console.log('✓ Settings saved successfully');
    console.log('Saved settings:', {
      twilioAccountSid: savedSettings.twilioAccountSid,
      twilioAuthToken: savedSettings.twilioAuthToken ? '***' : undefined,
      twilioPhoneNumber: savedSettings.twilioPhoneNumber,
      sendGridApiKey: savedSettings.sendGridApiKey ? '***' : undefined,
      sendGridFromEmail: savedSettings.sendGridFromEmail,
    });

    console.log('\n2. Loading settings back...');
    const loadedSettings = await SettingsService.getSettings();

    if (!loadedSettings) {
      console.error('✗ Failed to load settings - returned null');
      process.exit(1);
    }

    console.log('✓ Settings loaded successfully');
    console.log('Loaded settings:', {
      twilioAccountSid: loadedSettings.twilioAccountSid,
      twilioAuthToken: loadedSettings.twilioAuthToken ? '***' : undefined,
      twilioPhoneNumber: loadedSettings.twilioPhoneNumber,
      sendGridApiKey: loadedSettings.sendGridApiKey ? '***' : undefined,
      sendGridFromEmail: loadedSettings.sendGridFromEmail,
    });

    // Verify all fields match
    console.log('\n3. Verifying data integrity...');
    const checks = [
      { field: 'twilioAccountSid', expected: testSettings.twilioAccountSid, actual: loadedSettings.twilioAccountSid },
      { field: 'twilioAuthToken', expected: testSettings.twilioAuthToken, actual: loadedSettings.twilioAuthToken },
      { field: 'twilioPhoneNumber', expected: testSettings.twilioPhoneNumber, actual: loadedSettings.twilioPhoneNumber },
      { field: 'sendGridApiKey', expected: testSettings.sendGridApiKey, actual: loadedSettings.sendGridApiKey },
      { field: 'sendGridFromEmail', expected: testSettings.sendGridFromEmail, actual: loadedSettings.sendGridFromEmail },
    ];

    let allPassed = true;
    for (const check of checks) {
      if (check.expected === check.actual) {
        console.log(`✓ ${check.field} matches`);
      } else {
        console.error(`✗ ${check.field} mismatch - expected: ${check.expected}, actual: ${check.actual}`);
        allPassed = false;
      }
    }

    if (allPassed) {
      console.log('\n✓ All checks passed! Settings roundtrip is working correctly.');
      process.exit(0);
    } else {
      console.error('\n✗ Some checks failed. Please review the output above.');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n✗ Test failed with error:', error);
    process.exit(1);
  }
}

// Run the test
testSettingsRoundtrip();
