import express from 'express';
import { saveMessage, getChatHistory } from '../controllers/messageController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All message routes are protected
router.post('/', authMiddleware, saveMessage);
router.get('/:userId', authMiddleware, getChatHistory);

export default router;
