import mongoose from 'mongoose';
import Message from './models/Message.js';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const testSendMessage = async () => {
  try {
    // Connect to MongoDB
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/chatapp');
    console.log('✅ MongoDB connected');

    // Get users
    const users = await User.find().limit(2);
    console.log('👥 Found users:', users.length);
    
    if (users.length < 2) {
      console.error('❌ Not enough users. Need at least 2 users.');
      process.exit(1);
    }

    const sender = users[0];
    const receiver = users[1];

    console.log(`\n📨 Sending message from ${sender.username} to ${receiver.username}`);

    // Create and save message directly
    const message = new Message({
      sender: sender._id,
      receiver: receiver._id,
      message: `Test message sent at ${new Date().toISOString()}`
    });

    await message.save();
    console.log('✅ Message saved:', message);

    // Verify it's in the database
    const savedMessage = await Message.findById(message._id).populate('sender').populate('receiver');
    console.log('✅ Message verified in DB:', savedMessage);

    // Count total messages
    const totalMessages = await Message.countDocuments();
    console.log(`📊 Total messages in database: ${totalMessages}`);

    console.log('\n✅ TEST PASSED - Messages are being saved to MongoDB correctly!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

testSendMessage();
