import Message from '../models/Message.js';

// Save message to database
export const saveMessage = async (req, res) => {
  try {
    const { receiverId, message } = req.body;
    const senderId = req.userId;

    if (!receiverId || !message) {
      return res.status(400).json({ message: 'Please provide receiver and message' });
    }

    const newMessage = new Message({
      sender: senderId,
      receiver: receiverId,
      message
    });

    await newMessage.save();

    // Populate sender and receiver info
    await newMessage.populate('sender', '-password');
    await newMessage.populate('receiver', '-password');

    res.status(201).json({
      success: true,
      message: newMessage
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get chat history between two users
export const getChatHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId;

    // Fetch messages between current user and selected user
    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId }
      ]
    })
      .populate('sender', '-password')
      .populate('receiver', '-password')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      messages
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
