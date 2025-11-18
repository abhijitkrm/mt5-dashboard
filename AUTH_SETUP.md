# Authentication Setup Guide

## Overview

The MT5 Dashboard now includes user authentication with MongoDB storage for user accounts and MT5 trading account credentials.

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the dashboard directory:

```bash
cp .env.local.example .env.local
```

Update the values:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://abhijitkrm001:<YOUR_PASSWORD>@price-data.kiiqy.mongodb.net/?appName=price-data

# NextAuth
AUTH_SECRET=<generate-with-openssl-rand-base64-32>
AUTH_URL=http://localhost:3000
```

### 2. Generate AUTH_SECRET

Run this command to generate a secure secret:

```bash
openssl rand -base64 32
```

Copy the output and paste it as your `AUTH_SECRET` in `.env.local`.

### 3. MongoDB Database Structure

The application will automatically create these collections:

#### `users` Collection
```typescript
{
  _id: ObjectId,
  email: string,
  password: string, // bcrypt hashed
  name: string,
  createdAt: Date,
  updatedAt: Date
}
```

#### `mt5_accounts` Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId, // Reference to users collection
  broker: string,
  server: string,
  accountNumber: string,
  password: string, // bcrypt encrypted
  status: 'active' | 'inactive',
  balance: number (optional),
  pnl: number (optional),
  createdAt: Date,
  updatedAt: Date
}
```

## Features

### Authentication Pages

1. **Login** (`/login`)
   - Email/password authentication
   - Error handling
   - Redirect to dashboard on success
   - Link to signup page

2. **Signup** (`/signup`)
   - User registration
   - Password confirmation
   - Email validation
   - Automatic redirect to login

### API Routes

1. **POST `/api/signup`**
   - Creates new user account
   - Hashes password with bcrypt
   - Validates email uniqueness

2. **POST `/api/auth/[...nextauth]`**
   - NextAuth.js authentication
   - Credentials provider
   - JWT session strategy

3. **GET/POST `/api/mt5-accounts`**
   - GET: Fetch user's MT5 accounts
   - POST: Add new MT5 account
   - Requires authentication
   - Encrypts MT5 passwords

## Security Features

- ✅ Password hashing with bcrypt (10 rounds)
- ✅ JWT-based sessions
- ✅ Encrypted MT5 account passwords
- ✅ Protected API routes
- ✅ MongoDB connection pooling
- ✅ Environment variable configuration

## Usage

### 1. Create an Account

1. Navigate to `/signup`
2. Fill in your details
3. Click "Create account"
4. You'll be redirected to login

### 2. Login

1. Navigate to `/login`
2. Enter your email and password
3. Click "Login"
4. You'll be redirected to `/dashboard`

### 3. Add MT5 Account

Once logged in, you can add MT5 accounts via the API:

```typescript
const response = await fetch('/api/mt5-accounts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    broker: 'Exness',
    server: 'Exness-MT5Real',
    accountNumber: '12345678',
    password: 'your-mt5-password'
  })
})
```

### 4. Fetch MT5 Accounts

```typescript
const response = await fetch('/api/mt5-accounts')
const accounts = await response.json()
```

## Next Steps

1. **Protect Dashboard Routes**
   - Add middleware to check authentication
   - Redirect unauthenticated users to login

2. **Add MT5 Account Dialog**
   - Create UI for adding MT5 accounts
   - Integrate with `/api/mt5-accounts` endpoint

3. **Session Management**
   - Add logout functionality
   - Display user info in header

4. **Password Reset**
   - Add forgot password flow
   - Email verification

## Development

```bash
# Start development server
pnpm dev

# The following pages are now available:
# - http://localhost:3000/login
# - http://localhost:3000/signup
# - http://localhost:3000/dashboard (requires auth)
```

## Production Considerations

Before deploying to production:

1. Use strong `AUTH_SECRET`
2. Enable HTTPS
3. Add rate limiting
4. Implement email verification
5. Add 2FA support
6. Set up MongoDB indexes
7. Add audit logging
8. Implement session timeout

## MongoDB Indexes

For better performance, create these indexes:

```javascript
// users collection
db.users.createIndex({ email: 1 }, { unique: true })

// mt5_accounts collection
db.mt5_accounts.createIndex({ userId: 1 })
db.mt5_accounts.createIndex({ accountNumber: 1 })
```

## Troubleshooting

### "Cannot connect to MongoDB"
- Check your `MONGODB_URI` in `.env.local`
- Ensure your IP is whitelisted in MongoDB Atlas
- Verify network connectivity

### "Invalid credentials"
- Check email and password are correct
- Ensure user account exists
- Check MongoDB connection

### "Session not found"
- Verify `AUTH_SECRET` is set
- Check NextAuth configuration
- Clear browser cookies and try again
