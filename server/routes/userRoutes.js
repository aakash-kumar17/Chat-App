import express from 'express';
import { getAllUsers, getCurrentUser } from '../controllers/userController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All user routes are protected
router.get('/', authMiddleware, getAllUsers);
router.get('/me', authMiddleware, getCurrentUser);

export default router;
