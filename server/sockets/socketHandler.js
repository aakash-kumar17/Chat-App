import Message from '../models/Message.js';
import User from '../models/User.js';

// Store online users: { userId: socketId }
const onlineUsers = new Map();

export const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // User setup: associate socket with userId
    socket.on('setup', async (userId) => {
      socket.userId = userId;
      onlineUsers.set(userId, socket.id);

      // Update user online status
      await User.findByIdAndUpdate(userId, { isOnline: true });

      // Notify all users that this user is online
      io.emit('userOnline', userId);

      console.log(`User ${userId} is online`);
    });

    // Handle real-time message sending
    socket.on('sendMessage', async (data) => {
      try {
        const { senderId, receiverId, message } = data;
        
        console.log('📨 Socket received sendMessage event:', {
          senderId,
          receiverId,
          message,
          socketUserId: socket.userId
        });

        if (!senderId || !receiverId || !message) {
          console.error('❌ Missing required fields:', { senderId, receiverId, message });
          socket.emit('error', { message: 'Please provide sender, receiver, and message' });
          return;
        }

        // Save message to database
        const newMessage = new Message({
          sender: senderId,
          receiver: receiverId,
          message
        });

        await newMessage.save();
        console.log('✅ Message saved to MongoDB:', newMessage._id);

        // Populate sender and receiver info
        await newMessage.populate('sender', '-password');
        await newMessage.populate('receiver', '-password');

        console.log('✅ Message populated:', newMessage);

        // Get receiver's socket id
        const receiverSocketId = onlineUsers.get(receiverId);
        console.log('🔍 Receiver socket ID:', receiverSocketId, 'Online users:', Array.from(onlineUsers.keys()));

        // Emit message to receiver if online
        if (receiverSocketId) {
          console.log('📤 Sending message to receiver:', receiverId);
          io.to(receiverSocketId).emit('receiveMessage', newMessage);
        } else {
          console.log('⚠️ Receiver not online:', receiverId);
        }

        // Emit confirmation to sender
        console.log('📤 Sending messageSent confirmation to sender');
        socket.emit('messageSent', newMessage);
      } catch (error) {
        console.error('❌ Message sending error:', error);
        socket.emit('error', { message: 'Failed to send message', error: error.message });
      }
    });

    // Handle user disconnect
    socket.on('disconnect', async () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);

        // Update user offline status
        await User.findByIdAndUpdate(socket.userId, { isOnline: false });

        // Notify all users that this user went offline
        io.emit('userOffline', socket.userId);

        console.log(`User ${socket.userId} is offline`);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { receiverId } = data;
      const receiverSocketId = onlineUsers.get(receiverId);

      if (receiverSocketId) {
        io.to(receiverSocketId).emit('userTyping', {
          senderId: socket.userId
        });
      }
    });

    // Handle stop typing
    socket.on('stopTyping', (data) => {
      const { receiverId } = data;
      const receiverSocketId = onlineUsers.get(receiverId);

      if (receiverSocketId) {
        io.to(receiverSocketId).emit('userStopTyping', {
          senderId: socket.userId
        });
      }
    });
  });
};

export { onlineUsers };
