# Backend Implementation Guide

## Overview
This document describes the complete backend implementation for the QuickMsg application, including Twilio SMS and SendGrid email integrations.

## Architecture

### Directory Structure
```
server/
├── models/
│   └── Settings.ts          # Settings model for storing Twilio/SendGrid credentials
├── routes/
│   ├── settingsRoutes.ts    # Settings management endpoints
│   ├── smsRoutes.ts         # SMS sending endpoint
│   └── emailRoutes.ts       # Email sending endpoint
├── services/
│   └── settingsService.ts   # Settings business logic
├── utils/
│   ├── twilio.ts            # Twilio API integration
│   └── sendgrid.ts          # SendGrid API integration
└── scripts/
    └── testIntegration.ts   # Integration test script
```

## API Endpoints

### Settings Endpoints

#### GET /api/settings
Get user's Twilio and SendGrid settings.

**Authentication:** Required (Bearer token)

**Response:**
```json
{
  "settings": {
    "twilioAccountSid": "string",
    "twilioAuthToken": "string",
    "twilioPhoneNumber": "string",
    "sendGridApiKey": "string",
    "sendGridFromEmail": "string"
  }
}
```

#### POST /api/settings
Save or update user's settings.

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "twilioAccountSid": "string",
  "twilioAuthToken": "string",
  "twilioPhoneNumber": "string",
  "sendGridApiKey": "string",
  "sendGridFromEmail": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Settings saved successfully",
  "settings": { /* same as above */ }
}
```

### SMS Endpoint

#### POST /api/sms/send
Send an SMS message via Twilio.

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "phoneNumber": "+1234567890",
  "message": "Your message here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SMS sent successfully to +1234567890",
  "messageSid": "SM..."
}
```

**Validation:**
- Phone number must be in E.164 format (starts with +)
- Message cannot be empty
- Message must be ≤ 1600 characters
- User must have configured Twilio settings

### Email Endpoint

#### POST /api/email/send
Send an email via SendGrid.

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "to": "recipient@example.com",
  "subject": "Email Subject",
  "message": "Email body content"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully to recipient@example.com",
  "messageId": "..."
}
```

**Validation:**
- Email must be valid format
- Subject cannot be empty (max 200 chars)
- Message cannot be empty
- User must have configured SendGrid settings

## Integration Services

### Twilio Integration (`utils/twilio.ts`)

**Features:**
- SMS sending via Twilio REST API
- E.164 phone number validation
- Comprehensive error handling
- Twilio-specific error message parsing

**Configuration Required:**
- Account SID
- Auth Token
- From Phone Number (must be purchased from Twilio)

**Error Handling:**
- Invalid credentials
- Invalid phone numbers
- Insufficient account balance
- Rate limiting

### SendGrid Integration (`utils/sendgrid.ts`)

**Features:**
- Email sending via SendGrid Mail Send API
- Email format validation
- Plain text email support
- Comprehensive error handling

**Configuration Required:**
- SendGrid API Key
- Verified sender email address

**Error Handling:**
- Invalid API key
- Unverified sender address
- Daily sending limit exceeded
- Invalid recipient addresses

## Database Models

### Settings Model
Stores user-specific Twilio and SendGrid credentials.

**Schema:**
```typescript
{
  userId: ObjectId (ref: User, unique),
  twilioAccountSid: String,
  twilioAuthToken: String,
  twilioPhoneNumber: String,
  sendGridApiKey: String,
  sendGridFromEmail: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Security

1. **Authentication:** All endpoints require valid JWT bearer token
2. **User Isolation:** Settings are user-specific (isolated by userId)
3. **Credential Storage:** API keys stored in MongoDB (consider encryption for production)
4. **Input Validation:** All inputs validated before processing
5. **Error Messages:** Sanitized error messages returned to clients

## Testing

### Integration Test Script
Run the integration test to verify all endpoints:

```bash
cd server
npm run test:integration
```

**What it tests:**
- Server health check
- User authentication
- Settings GET/POST endpoints
- SMS endpoint validation
- Email endpoint validation

## Getting Started

### Prerequisites
1. MongoDB running and accessible
2. Twilio account with:
   - Account SID
   - Auth Token
   - Phone number with SMS capabilities
3. SendGrid account with:
   - API Key
   - Verified sender email address

### Setup Steps

1. **Configure Environment Variables**
   Ensure `.env` contains:
   ```
   DATABASE_URL=mongodb://localhost:27017/quickmsg
   PORT=3000
   JWT_SECRET=your_jwt_secret
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Server**
   ```bash
   npm run dev
   ```

4. **Run Integration Test**
   ```bash
   npm run test:integration
   ```

5. **Configure Credentials in UI**
   - Register/login to the application
   - Navigate to Settings page
   - Enter your Twilio and SendGrid credentials
   - Save settings

6. **Send Test Messages**
   - Go to SMS page and send a test SMS
   - Go to Email page and send a test email

## Common Issues & Troubleshooting

### Twilio Errors

**"Authentication Error - invalid username"**
- Check Account SID and Auth Token are correct
- Ensure no extra spaces in credentials

**"The 'To' number is not a valid phone number"**
- Ensure phone number is in E.164 format (+country code + number)
- Example: +14155552671

**"Insufficient funds"**
- Add credits to your Twilio account
- Check account balance in Twilio console

### SendGrid Errors

**"The provided authorization grant is invalid"**
- Check API Key is correct
- Ensure API Key has "Mail Send" permissions

**"The from email address is not verified"**
- Verify the sender email in SendGrid dashboard
- Check verification email and click the link

**"Daily sending limit exceeded"**
- Free tier: 100 emails/day
- Upgrade your SendGrid plan for higher limits

## API Response Format

All endpoints follow consistent response format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* optional additional data */ }
}
```

**Error Response:**
```json
{
  "error": "Error message describing what went wrong"
}
```

## Logging

The backend includes comprehensive logging:
- User actions (settings saved, SMS sent, etc.)
- Error details (with full stack traces)
- API request/response logging
- Integration service calls

Check server logs for debugging:
```bash
# Logs are displayed in the terminal running the server
```

## Production Considerations

1. **Encrypt Sensitive Data:** Encrypt API keys and tokens in database
2. **Rate Limiting:** Add rate limiting to prevent abuse
3. **Cost Monitoring:** Monitor Twilio/SendGrid usage and costs
4. **Error Alerting:** Set up alerts for failed integrations
5. **Audit Logging:** Track all SMS/email sends for compliance
6. **Backup Credentials:** Securely backup configuration
7. **Environment Variables:** Use proper secret management (not .env in production)

## Dependencies

- `axios`: HTTP client for API requests
- `mongoose`: MongoDB ODM
- `express`: Web framework
- `jsonwebtoken`: JWT authentication
- `dotenv`: Environment configuration

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server
- `npm run lint` - Lint code
- `npm run test:integration` - Run integration tests
