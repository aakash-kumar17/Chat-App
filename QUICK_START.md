# Quick Start Guide

## ✅ Application Status: Complete and Ready to Run

All components are integrated and configured. Follow these steps to start the chat application.

## Step 1: Prepare Your Environment

### Install MongoDB (if not already installed)

**Option A: Local MongoDB**
```bash
# Windows - Download and install from https://www.mongodb.com/try/download/community

# macOS
brew install mongodb-community
brew services start mongodb-community

# Linux (Ubuntu)
sudo apt-get install -y mongodb
sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Cloud)**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a cluster
- Get connection string
- Update `server/.env` with your connection string

## Step 2: Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend (in a new terminal)
cd client
npm install
```

## Step 3: Start MongoDB and Backend Server

**Terminal 1 - Start MongoDB:**
```bash
mongod
# Or if installed via Homebrew/systemctl, it may already be running
```

**Terminal 2 - Start Backend Server:**
```bash
cd server
npm run dev
```

Expected output:
```
Server running on port 5000
Client URL: http://localhost:5173
```

## Step 4: Start Frontend Development Server

**Terminal 3 - Start Frontend:**
```bash
cd client
npm run dev
```

Expected output:
```
VITE v7.3.1  ready in 123 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

## Step 5: Open Application in Browser

Go to: **http://localhost:5173**

## Step 6: Test the Application

### Create First Account:
1. Click "Sign Up" or go to `/register`
2. Enter:
   - Username: `user1` (min 3 characters)
   - Email: `user1@example.com`
   - Password: `password123` (min 6 characters)
3. Click "Create Account"
4. You'll be redirected to login

### Create Second Account (in another browser/incognito window):
1. Repeat the process with:
   - Username: `user2`
   - Email: `user2@example.com`
   - Password: `password123`

### Login and Chat:
1. Login with first account
2. You'll see the user list on the left sidebar
3. Select "user2" from the list
4. Type a message and press Enter
5. In the other browser window (where user2 is logged in), the message appears in real-time! 💬

## Key Files Overview

```
Chat-App/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Chat.jsx           ← Main chat interface (real APIs + Socket.io)
│   │   │   ├── Login.jsx          ← Login with backend integration
│   │   │   └── Register.jsx       ← Registration with backend integration
│   │   ├── services/
│   │   │   └── apiService.js      ← API calls + JWT interceptor
│   │   ├── context/
│   │   │   └── AuthContext.jsx    ← Authentication state management
│   │   └── components/
│   │       └── ProtectedRoute.jsx ← Route protection
│   └── .env.local                 ← API URL configuration
│
└── server/
    ├── controllers/               ← Business logic
    ├── models/
    │   ├── User.js               ← User schema with encryption
    │   └── Message.js            ← Message schema with indexing
    ├── routes/                   ← API endpoints
    ├── sockets/
    │   └── socketHandler.js      ← Real-time events
    ├── middleware/
    │   └── authMiddleware.js     ← JWT verification
    ├── index.js                  ← Express + Socket.io server
    └── .env                      ← MongoDB, JWT, Port config
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                  │
├─────────────────────────────────────────────────────────────┤
│  Landing Page → Register/Login → Chat Interface             │
│  - Routes: /, /register, /login, /chat (protected)          │
│  - Auth Context for state management                        │
│  - Axios with JWT interceptor for API calls                 │
│  - Socket.io client for real-time messaging                 │
└────────────────┬──────────────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
    REST API          WebSocket
    (Axios)          (Socket.io)
        │                 │
┌───────┴───────┬─────────┴─────────────────────────────────────┐
│        BACKEND (Node.js + Express)                            │
├───────────────┬────────────────────────────────────────────────┤
│  Routes:      │  Socket.io Events:                            │
│  /api/auth/*  │  - setup, sendMessage                         │
│  /api/users/* │  - receiveMessage, typing                     │
│  /api/msgs/*  │  - userOnline, userOffline                    │
└──────┬────────┴──────────────────────┬───────────────────────┘
       │                               │
       └───────────────┬───────────────┘
                       │
                 ┌──────┴──────┐
                 │             │
         MongoDB Database  JWT Authentication
         (User, Message)  (7-day expiry)
                 │             │
         ┌───────┴─────────────┴───────┐
         │  Secure Data Storage        │
         │  - Password hashing         │
         │  - Message persistence      │
         │  - User status tracking     │
         └─────────────────────────────┘
```

## Authentication Flow

```
USER INPUT          FRONTEND              BACKEND         DATABASE
   │                   │                      │                 │
   ├─ Register ──────> Register.jsx          │                 │
   │                   │── useAuth()          │                 │
   │                   │── validateForm()     │                 │
   │                   └─> POST /auth/reg ──> authController    │
   │                                         │── hash password   │
   │                                         │── save user ─────> DB
   │                                         <──────────────────┘
   │                   <─── response ────────┘
   │                   │── success message   
   │                   └─ redirect to /login
   │
   ├─ Login ────────> Login.jsx
   │                   │── useAuth()
   │                   │── validateForm()
   │                   └─> POST /auth/login -> authController
   │                                         │── find user
   │                                         │── compare password <─ DB
   │                                         │── generate JWT
   │                                         <──────────────────┘
   │                   <── token + user ─────
   │                   │── localStorage
   │                   │── AuthContext
   │                   └─ redirect to /chat
   │
   └─ Chat ────────> Chat.jsx
                      │── useAuth() ──> authenticated user
                      └─> JWT interceptor on all API requests
```

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot connect to MongoDB" | Ensure `mongod` is running. Check connection string in `server/.env` |
| "Cannot POST /api/auth/register" | Verify backend is running. Check server console for errors |
| "Messages not loading" | Clear localStorage, logout, and login again |
| "Socket.io connection failed" | Check if backend is running on port 5000 |
| "Typing indicator not working" | Socket.io might not be connected. Check console for errors |
| "JWT token expired" | Delete `authToken` from localStorage and login again |

## Useful Commands

```bash
# Clear npm cache (if installation issues)
npm cache clean --force

# Check Node version
node --version

# Check npm version
npm --version

# Kill process on port 5000 (if server stuck)
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9

# Kill process on port 5173 (frontend)
# Windows: same as above, just use 5173
# macOS/Linux: lsof -ti:5173 | xargs kill -9

# Database debugging
mongo             # Connect to local MongoDB

# Show all databases
show dbs

# Use chatapp database
use chatapp

# Show all collections
show collections

# View users
db.users.find()

# View messages
db.messages.find()
```

## Environment Variables Checklist

✅ **Frontend (.env.local)**
- [ ] VITE_API_URL=http://localhost:5000/api

✅ **Backend (.env)**
- [ ] MONGO_URI=mongodb://localhost:27017/chatapp (or your Atlas URL)
- [ ] JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
- [ ] PORT=5000
- [ ] NODE_ENV=development
- [ ] CLIENT_URL=http://localhost:5173

## What's Working Now ✅

- ✅ Landing page with navigation
- ✅ User registration with validation
- ✅ User login with JWT authentication
- ✅ Protected chat route
- ✅ Real-time messaging via Socket.io
- ✅ User list with online/offline status
- ✅ Chat history persistence
- ✅ Typing indicators
- ✅ Message timestamps
- ✅ Responsive UI
- ✅ Error handling and loading states

## What's Next (Future Enhancements)

- [ ] Group chats
- [ ] Message search
- [ ] File/image sharing
- [ ] Voice/video calls
- [ ] User profiles with avatars
- [ ] Message read receipts
- [ ] Dark mode
- [ ] Mobile app (React Native)

---

## 🎉 You're All Set!

3 terminals, 5 minutes, and you'll have a fully functional real-time chat app running!

**Questions?** Check [SETUP.md](./SETUP.md) for detailed information.

Happy Chatting! 💬
