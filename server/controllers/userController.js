import User from '../models/User.js';
import Message from '../models/Message.js';

// Get all users except logged-in user
export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.userId;

    // Fetch all users except current user, exclude password
    const users = await User.find({ _id: { $ne: currentUserId } }).select(
      '-password'
    );

    res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
