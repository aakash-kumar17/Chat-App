# Chat Application - Setup Guide

This is a complete real-time chat application built with React, Node.js, MongoDB, and Socket.io.

## Project Structure

```
Chat-App/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # UI components (Navbar, Hero, Features, Footer, ProtectedRoute)
│   │   ├── pages/         # Page components (Chat, Login, Register)
│   │   ├── styles/        # CSS files
│   │   ├── services/      # API service (apiService.js, socketService.js)
│   │   ├── context/       # React Context (AuthContext.jsx)
│   │   ├── App.jsx        # Main app with routing
│   │   └── main.jsx       # Entry point
│   ├── .env.local         # Environment variables
│   └── package.json
│
└── server/                # Node.js/Express backend
    ├── config/
    │   └── db.js          # MongoDB connection
    ├── controllers/       # Business logic (authController, userController, messageController)
    ├── middleware/        # Auth middleware
    ├── models/            # Database models (User, Message)
    ├── routes/            # API routes
    ├── sockets/           # Socket.io handlers
    ├── .env               # Environment variables
    ├── index.js           # Server entry point
    └── package.json
```

## Prerequisites

- **Node.js** (v14+)
- **npm** or **yarn**
- **MongoDB** (running locally on `mongodb://localhost:27017` or a remote MongoDB Atlas connection)

## Installation

### 1. Install Backend Dependencies

```bash
cd server
npm install
```

Required packages:
- express: Web framework
- mongoose: MongoDB ODM
- bcryptjs: Password hashing
- jsonwebtoken: JWT authentication
- socket.io: Real-time communication
- cors: Cross-origin requests
- dotenv: Environment variables

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

Required packages:
- react: UI library
- react-router-dom: Routing
- axios: HTTP client
- socket.io-client: Real-time client
- vite: Build tool

## Configuration

### Server Configuration (server/.env)

The file is already created with default values:

```env
MONGO_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**If using MongoDB Atlas:**
Replace `MONGO_URI` with your connection string:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp
```

### Client Configuration (client/.env.local)

Already created with:
```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Option 1: Run Backend and Frontend in Separate Terminals

**Terminal 1 - Start MongoDB:**
```bash
# Make sure MongoDB is running
mongod
```

**Terminal 2 - Start Backend Server:**
```bash
cd server
npm run dev
```

Server will start on `http://localhost:5000`

**Terminal 3 - Start Frontend Development Server:**
```bash
cd client
npm run dev
```

Frontend will start on `http://localhost:5173`

### Option 2: Run Both from Root (if package.json scripts are configured)

## How to Use

### 1. **Create Account**
- Go to `http://localhost:5173`
- Click "Sign Up" or navigate to `/register`
- Fill in username (min 3 chars), email, and password (min 6 chars)
- Click "Create Account"

### 2. **Login**
- Go to `/login`
- Enter email and password
- Click "Login"
- You'll be redirected to `/chat`

### 3. **Chat with Users**
- The left sidebar shows all registered users
- Click on a user to open chat
- Messages are fetched from the database (chat history)
- Type a message and press Enter or click the send button
- Messages appear in real-time using Socket.io

## Features Implemented

### Authentication
- ✅ User registration with validation
- ✅ User login with JWT tokens
- ✅ Password hashing with bcrypt
- ✅ JWT token persistence in localStorage
- ✅ Protected chat route (redirects to login if not authenticated)
- ✅ Logout functionality

### Real-Time Messaging
- ✅ Socket.io connection with JWT authentication
- ✅ Real-time message sending and receiving
- ✅ Online/offline user status
- ✅ Typing indicators
- ✅ Message history retrieval from database

### UI/UX
- ✅ Responsive landing page (Navbar, Hero, Features, Footer)
- ✅ Professional authentication pages (Register, Login)
- ✅ Full-featured chat interface
- ✅ User search by username or email
- ✅ Error handling and validation messages
- ✅ Loading states
- ✅ Beautiful CSS styling (no Tailwind)

### API Endpoints

**Authentication:**
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/logout` - Logout (protected)

**Users:**
- `GET /api/users` - Get all users except current user (protected)
- `GET /api/users/me` - Get current user info (protected)

**Messages:**
- `GET /api/messages/:userId` - Get chat history with a user (protected)
- `POST /api/messages` - Send a message (protected)

### Socket.io Events

**Client to Server:**
- `setup(userId)` - Register user connection
- `sendMessage(data)` - Send a message
- `typing(data)` - Notify typing
- `stopTyping(data)` - Stop typing notification
- `disconnect` - User disconnected

**Server to Client:**
- `receiveMessage(data)` - Receive message in real-time
- `userOnline(userId)` - User came online
- `userOffline(userId)` - User went offline
- `userTyping(data)` - User is typing
- `userStopTyping(data)` - User stopped typing

## Troubleshooting

### 1. **"Connection Refused" Error**
- Make sure MongoDB is running: `mongod`
- Check server is running on port 5000
- Verify `MONGO_URI` in `server/.env`

### 2. **"Cannot POST /api/auth/register"**
- Ensure server is running
- Check API url in client `.env.local` (should be `http://localhost:5000/api`)
- Restart both client and server

### 3. **Messages Not Sending**
- Check WebSocket connection (Socket.io)
- Verify JWT token is stored in localStorage
- Check browser DevTools console for errors
- Restart server

### 4. **Users Not Loading**
- Make sure you're logged in
- Check network tab in DevTools
- Verify `GET /api/users` endpoint returns data

### 5. **MongoDB Connection Error**
- Install MongoDB locally or use MongoDB Atlas
- Check connection string in `.env`
- Verify MongoDB credentials (if using Atlas)
- Test connection: `mongo mongodb://localhost:27017`

## Database Schema

### User Model
```javascript
{
  username: String (unique, 3+ chars),
  email: String (unique, validated),
  password: String (6+ chars, hashed),
  isOnline: Boolean (default: false),
  timestamps: true
}
```

### Message Model
```javascript
{
  sender: ObjectId (User reference),
  receiver: ObjectId (User reference),
  message: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Development Notes

### Frontend Tech Stack
- React 19
- Vite 7.3.1 (build tool)
- React Router DOM (routing)
- Axios (HTTP client)
- Socket.io-client (real-time)
- Plain CSS (no framework)

### Backend Tech Stack
- Node.js/Express.js
- MongoDB/Mongoose
- Socket.io
- JWT (jsonwebtoken)
- bcryptjs (password hashing)

### Authentication Flow
1. User registers with username, email, password
2. Password is hashed with bcrypt (10 rounds)
3. User data stored in MongoDB
4. On login, password validated against hash
5. JWT token generated (7-day expiration)
6. Token stored in localStorage
7. API interceptor adds token to all requests
8. Protected routes check token before access

### Message Flow (Real-Time)
1. User sends message via Socket.io
2. Server receives and saves to MongoDB
3. Server broadcasts to recipient if online
4. Both users receive notification in real-time
5. Chat history persists in database

## Next Steps / Enhancements

Possible improvements:
- [ ] User profiles with profile pictures
- [ ] Message editing and deletion
- [ ] Group chats
- [ ] Message search functionality
- [ ] File/image sharing
- [ ] Voice/video calls
- [ ] Message reactions (emojis)
- [ ] Last seen timestamps
- [ ] Message read receipts
- [ ] User blocking
- [ ] Theme switching (dark mode)
- [ ] Mobile app (React Native)
- [ ] Progressive Web App (PWA)

## Support

For issues or questions:
1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure MongoDB is running
4. Check network requests in DevTools
5. Review server logs on the terminal

---

**Happy Chatting! 💬**
