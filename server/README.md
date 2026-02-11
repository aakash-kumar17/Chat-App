# Chat Application Backend

## Architecture

```
backend/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register, Login, Logout
│   ├── userController.js      # Get users for sidebar
│   └── messageController.js   # Save and fetch messages
├── middleware/
│   └── authMiddleware.js      # JWT verification
├── models/
│   ├── User.js                # User schema
│   └── Message.js             # Message schema
├── routes/
│   ├── authRoutes.js          # /api/auth/*
│   ├── userRoutes.js          # /api/users/*
│   └── messageRoutes.js       # /api/messages/*
├── sockets/
│   └── socketHandler.js       # Socket.io real-time logic
├── index.js                   # Main server entry point
├── .env                       # Environment variables
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user (protected)

### Users
- `GET /api/users` - Get all users except current (protected)
- `GET /api/users/me` - Get current user (protected)

### Messages
- `POST /api/messages` - Save message (protected)
- `GET /api/messages/:userId` - Get chat history (protected)

## Socket.io Events

### Client → Server
- `setup` - Register user on connection
- `sendMessage` - Send real-time message
- `typing` - User is typing
- `stopTyping` - User stopped typing

### Server → Client
- `receiveMessage` - Receive message in real-time
- `userOnline` - User came online
- `userOffline` - User went offline
- `userTyping` - Someone is typing
- `userStopTyping` - Someone stopped typing

## Setup & Running

### Prerequisites
- Node.js installed
- MongoDB running locally (`mongodb://localhost:27017`)

### Installation
```bash
cd server
npm install
```

### Environment Variables
Create `.env` file with:
```
MONGO_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Running
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

## Security Features
- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT authentication with 7-day expiration
- ✅ Protected routes with middleware
- ✅ Input validation
- ✅ CORS enabled for client origin
- ✅ Password excluded from user responses

## Database Indexes
- User: `username`, `email` (unique)
- Message: compound index on `(sender, receiver, createdAt)`
- Message: index on `(receiver, createdAt)` for faster queries

## Error Handling
- Proper HTTP status codes
- Meaningful error messages
- Validation on both schema and controller level
- Async/await with try-catch blocks
