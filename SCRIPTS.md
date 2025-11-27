# QuickMsg - Utility Scripts Guide

This document describes the utility scripts available in the QuickMsg project for database management, testing, and development.

## Table of Contents

- [Overview](#overview)
- [Database Management Scripts](#database-management-scripts)
- [Testing Scripts](#testing-scripts)
- [Settings Management Scripts](#settings-management-scripts)
- [Script Locations](#script-locations)

## Overview

QuickMsg includes several utility scripts to help with common development tasks:

- **Database seeding**: Create initial admin users
- **Database cleanup**: Remove all data for testing
- **API testing**: Verify all endpoints are working
- **Settings management**: Manage application configuration

All scripts can be run from the root directory using npm commands.

## Database Management Scripts

### Seed Admin User

Creates an admin user for initial setup and testing.

**Command:**
```bash
npm run seed:admin
```

**What it does:**
- Connects to MongoDB database
- Checks if admin user already exists
- Creates admin user with predefined credentials
- Displays credentials for login

**Default Admin Credentials:**
- Email: `admin@quickmsg.com`
- Password: `Admin123!`
- Role: `admin`

**Important:** Change the admin password after first login!

**Example Output:**
```
🌱 Starting admin user seed...
✓ Connected to database
Creating admin user...
✓ Admin user created successfully

📋 Admin Credentials:
   Email: admin@quickmsg.com
   Password: Admin123!
   Role: admin

⚠️  Please change the admin password after first login!
```

**Idempotent:** Running this script multiple times is safe - it will skip creation if admin already exists.

---

### Clean Database

Removes ALL data from the database. Use with caution!

**Command (requires confirmation):**
```bash
npm run db:clean
```

This will show a warning message with instructions.

**To actually clean the database:**
```bash
cd server && npm run db:clean -- --confirm
```

**What it does:**
- Connects to MongoDB database
- Lists all collections
- Deletes all documents from every collection
- Reports number of documents deleted

**⚠️ WARNING:** This action is irreversible! All data will be permanently deleted.

**Example Output:**
```
🧹 Starting database cleanup...
⚠️  WARNING: This will delete ALL data from the database!
✓ Connected to database
📦 Found 2 collection(s)
   - users: 5 document(s) deleted
   - settings: 1 document(s) deleted

✓ Database cleanup completed
   Total documents deleted: 6
✓ Database connection closed
```

**Use Cases:**
- Resetting development environment
- Cleaning up test data
- Starting fresh with a clean slate

---

## Testing Scripts

### API Endpoint Tests

Comprehensive test suite for all API endpoints.

**Command:**
```bash
npm run test:api
```

**Prerequisites:**
- Server must be running on port 3000
- MongoDB must be accessible

**What it tests:**
1. ✓ Health check endpoint
2. ✓ User registration
3. ✓ User login
4. ✓ Get user profile
5. ✓ Token refresh
6. ✓ Get settings (empty)
7. ✓ Save settings
8. ✓ Get settings (configured)
9. ✓ Send SMS (with test credentials)
10. ✓ Send email (with test credentials)
11. ✓ User logout
12. ✓ Protected route access after logout

**Example Output:**
```
🧪 Starting API Endpoint Tests

Base URL: http://localhost:3000
Test Email: test-1234567890@example.com

✓ Health Check (GET /ping) (3ms)
✓ Register User (POST /api/auth/register) (104ms)
✓ Login User (POST /api/auth/login) (76ms)
✓ Get User Profile (GET /api/auth/me) (7ms)
...

============================================================
📊 Test Summary
============================================================
Total Tests: 12
Passed: 10
Failed: 2
Total Time: 350ms

✅ All tests passed!
```

**Note:** Some tests may fail if certain features are not fully implemented. This is expected behavior during development.

---

### Integration Tests

Run existing integration tests:

```bash
npm run test:integration
```

Tests Twilio SMS and SendGrid email integration with actual API calls.

---

### Settings Tests

Test file-based settings storage:

```bash
npm run test:settings
```

Tests read, write, and update operations on settings storage.

```bash
npm run test:roundtrip
```

Tests full save and load cycle for settings.

---

## Settings Management Scripts

### Clean Settings

Removes saved Twilio and SendGrid configuration.

**Command:**
```bash
npm run settings:clean
```

**What it does:**
- Deletes `server/data/settings.json` file
- Resets all saved API credentials

**Example Output:**
```
Settings deleted successfully
```

**Use Cases:**
- Resetting API configuration
- Removing test credentials
- Starting fresh with new accounts

---

## Script Locations

All scripts are located in the `server/scripts/` directory:

```
server/scripts/
├── seedAdmin.ts              # Create admin user
├── cleanupDatabase.ts        # Delete all database data
├── testApiEndpoints.ts       # Comprehensive API tests
├── cleanupSettings.ts        # Remove settings file
├── testIntegration.ts        # Integration tests (existing)
├── testSettingsFile.ts       # Settings storage tests (existing)
└── testSettingsRoundtrip.ts  # Settings roundtrip tests (existing)
```

## Running Scripts Directly

You can also run scripts directly from the server directory:

```bash
cd server

# Run any script
npm run seed:admin
npm run db:clean
npm run test:api
npm run settings:clean
```

## Development Workflow

### Initial Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create admin user:**
   ```bash
   npm run seed:admin
   ```

3. **Start application:**
   ```bash
   npm run start
   ```

4. **Test endpoints:**
   ```bash
   npm run test:api
   ```

### Reset Everything

To completely reset your development environment:

```bash
# Clean database
cd server && npm run db:clean -- --confirm

# Clean settings
npm run settings:clean

# Re-seed admin user
npm run seed:admin
```

## Troubleshooting

### Script Fails to Connect to Database

**Error:** `Error: connect ECONNREFUSED 127.0.0.1:27017`

**Solution:** Ensure MongoDB is running:
```bash
# macOS/Linux
mongod

# Windows
net start MongoDB
```

### Test Script Can't Find Server

**Error:** `Server is not responding at http://localhost:3000`

**Solution:** Start the application first:
```bash
npm run start
```

Wait a few seconds for the server to fully start, then run tests.

### Admin User Already Exists

**Message:** `⚠️  Admin user already exists`

**This is normal!** The script is idempotent and won't create duplicate users.

To create a fresh admin:
1. Clean database: `cd server && npm run db:clean -- --confirm`
2. Re-seed: `npm run seed:admin`

## Best Practices

1. **Always use confirmation** for destructive operations (database cleanup)
2. **Run tests regularly** to catch regressions early
3. **Seed admin user** after cleaning database
4. **Clean settings** when switching between different API accounts
5. **Review test output** to understand what passed/failed

## Additional Notes

- All scripts include proper error handling and logging
- Scripts are designed to be idempotent where possible
- Database operations include connection cleanup
- Test scripts create temporary users (prefixed with `test-`)

## Contributing

When adding new scripts:

1. Place them in `server/scripts/`
2. Add npm script to `package.json`
3. Include error handling and logging
4. Update this documentation
5. Test thoroughly before committing

---

For more information, see the main [README.md](./README.md) file.
