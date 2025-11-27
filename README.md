# QuickMsg - SMS & Email Sender Application

A modern web application that enables users to send SMS messages and emails through Twilio's services. Built with React, Node.js, Express, and MongoDB.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Scripts](#scripts)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## ✨ Features

- **SMS Messaging**: Send SMS messages via Twilio API
- **Email Sending**: Send emails via SendGrid API
- **Settings Management**: Configure Twilio and SendGrid credentials
- **User Authentication**: JWT-based authentication with access and refresh tokens
- **Dark Mode Support**: Toggle between light and dark themes
- **Responsive Design**: Mobile-friendly interface using Tailwind CSS
- **Real-time Validation**: Form validation with instant feedback

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router DOM** for client-side routing
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Axios** for HTTP requests

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose for data persistence
- **JWT** for authentication
- **Twilio SDK** for SMS services
- **SendGrid SDK** for email services

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **MongoDB** (v6 or higher) - running locally or a MongoDB Atlas connection string

### Third-Party Service Accounts

You'll need accounts and API credentials for:

1. **Twilio** (for SMS functionality)
   - Sign up at [twilio.com](https://www.twilio.com)
   - Get: Account SID, Auth Token, and a Twilio Phone Number

2. **SendGrid** (for email functionality)
   - Sign up at [sendgrid.com](https://sendgrid.com)
   - Get: API Key and verify a sender email address

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd QuickMsg
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install client dependencies
   cd client
   npm install
   cd ..

   # Install server dependencies
   cd server
   npm install
   cd ..

   # Install shared dependencies
   cd shared
   npm install
   cd ..
   ```

## ⚙️ Configuration

### 1. Server Environment Variables

Create a `.env` file in the `server/` directory:

```bash
cd server
cp .env.example .env  # if .env.example exists, or create manually
```

Add the following environment variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/quickmsg

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production

# Session Configuration
SESSION_SECRET=your-session-secret-key-change-this
```

### 2. Twilio and SendGrid Configuration

After starting the application, navigate to the Settings page (`/settings`) and enter:

**Twilio Settings:**
- Account SID
- Auth Token
- SMS From Phone Number (in E.164 format, e.g., +1234567890)

**SendGrid Settings:**
- SendGrid API Key
- From Email Address (must be verified in SendGrid)

These settings are stored in `server/data/settings.json` and persist across server restarts.

## 🎮 Running the Application

### Development Mode

Run both client and server concurrently:

```bash
npm run start
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3000

### Run Client Only

```bash
cd client
npm run dev
```

### Run Server Only

```bash
cd server
npm run dev
```

### Production Build

```bash
# Build client
cd client
npm run build

# Build server
cd server
npm run build

# Run production server
cd server
npm start
```

## 📁 Project Structure

```
QuickMsg/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── api/           # API integration layer
│   │   ├── components/    # React components
│   │   │   └── ui/        # shadcn/ui components
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utility functions
│   │   ├── pages/         # Page components
│   │   ├── App.tsx        # Main app component
│   │   └── main.tsx       # Entry point
│   └── package.json
│
├── server/                # Express backend application
│   ├── config/           # Configuration files
│   ├── data/             # Persistent data storage
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   │   └── middlewares/  # Express middleware
│   ├── scripts/          # Utility scripts
│   ├── services/         # Business logic services
│   ├── utils/            # Utility functions
│   ├── server.ts         # Server entry point
│   └── package.json
│
├── shared/               # Shared code between client and server
│   ├── config/          # Shared configuration
│   └── types/           # TypeScript types
│
├── package.json         # Root package.json
└── README.md           # This file
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Request: { email: string, password: string }
Response: { accessToken: string, user: User }
```

#### Login
```
POST /api/auth/login
Request: { email: string, password: string }
Response: { accessToken: string, refreshToken: string, user: User }
```

#### Logout
```
POST /api/auth/logout
Headers: { Authorization: "Bearer <token>" }
Response: { message: string }
```

### Settings Endpoints

#### Get Settings
```
GET /api/settings
Response: {
  twilioAccountSid: string,
  twilioAuthToken: string,
  twilioFromPhone: string,
  sendgridApiKey: string,
  sendgridFromEmail: string
}
```

#### Save Settings
```
POST /api/settings
Request: {
  twilioAccountSid: string,
  twilioAuthToken: string,
  twilioFromPhone: string,
  sendgridApiKey: string,
  sendgridFromEmail: string
}
Response: { message: string }
```

### SMS Endpoints

#### Send SMS
```
POST /api/sms/send
Request: {
  toPhone: string,   # E.164 format
  message: string
}
Response: {
  success: boolean,
  messageSid: string,
  message: string
}
```

### Email Endpoints

#### Send Email
```
POST /api/email/send
Request: {
  toEmail: string,
  subject: string,
  message: string
}
Response: {
  success: boolean,
  message: string
}
```

## 🔧 Scripts

The project includes several utility scripts for common tasks:

### Seed Admin User

Create an admin user for testing:

```bash
npm run seed:admin
```

This creates a user with:
- Email: admin@quickmsg.com
- Password: Admin123!
- Role: admin

### Clean Database

Remove all data from the database:

```bash
npm run db:clean
```

**Warning**: This will delete all users and data. Use with caution!

### Clean Settings

Remove saved Twilio and SendGrid settings:

```bash
npm run settings:clean
```

### Test API Endpoints

Run integration tests for all API endpoints:

```bash
npm run test:api
```

### Lint Code

Check code quality:

```bash
# Lint all code
npm run lint

# Lint and fix issues
npm run lint:fix
```

### Other Server Scripts

```bash
cd server

# Test settings storage
npm run test:settings

# Test settings roundtrip
npm run test:roundtrip

# Full integration test
npm run test:integration
```

## 🧪 Testing

### Manual Testing

1. **Start the application**
   ```bash
   npm run start
   ```

2. **Open your browser** and navigate to http://localhost:5173

3. **Register a new account** at `/register`

4. **Configure settings** at `/settings` with your Twilio and SendGrid credentials

5. **Send SMS** at `/sms` - enter a phone number and message

6. **Send Email** at `/email` - enter recipient, subject, and message

### API Testing

Use the provided test script:

```bash
npm run test:api
```

Or use tools like:
- **Postman**: Import the API endpoints
- **cURL**: Test individual endpoints
- **Thunder Client**: VS Code extension

## 🐛 Troubleshooting

### Common Issues

#### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Ensure MongoDB is running. Start it with:
```bash
# macOS/Linux
mongod

# Windows
net start MongoDB
```

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**: Kill the process using the port:
```bash
# Find process
lsof -i :3000

# Kill process
kill -9 <PID>
```

#### Twilio/SendGrid Errors

**"Invalid credentials"**
- Verify your API keys in Settings page
- Check that Twilio phone number is verified
- Ensure SendGrid sender email is verified

**"Insufficient funds"** (Twilio)
- Add credits to your Twilio account

**"Daily sending limit exceeded"** (SendGrid)
- Upgrade your SendGrid plan or wait 24 hours

#### CORS Errors

The server is configured with CORS. If you encounter CORS issues:
1. Check that backend is running on port 3000
2. Verify proxy configuration in `client/vite.config.ts`

### Debug Mode

Enable detailed logging:

```bash
# Server logs
cd server
npm run dev

# Check server/data/settings.json for saved settings
cat server/data/settings.json
```

## 📝 Environment Variables Reference

### Server (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| PORT | Server port | No | 3000 |
| NODE_ENV | Environment | No | development |
| MONGODB_URI | MongoDB connection string | Yes | - |
| JWT_SECRET | JWT signing secret | Yes | - |
| JWT_REFRESH_SECRET | Refresh token secret | Yes | - |
| SESSION_SECRET | Session secret | Yes | - |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add my feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For issues and questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review the [API Documentation](#api-documentation)
- Check existing issues or create a new one

## 🔗 Related Documentation

- [Twilio SMS API Documentation](https://www.twilio.com/docs/sms)
- [SendGrid API Documentation](https://docs.sendgrid.com/)
- [React Documentation](https://react.dev/)
- [Express Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)

---

Built with ❤️ using React, Node.js, and modern web technologies.
