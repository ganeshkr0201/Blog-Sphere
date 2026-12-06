import { Router } from 'express';
import { getUserById, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Static route first – otherwise /profile would match /:id
router.put('/profile', protect, updateProfile);
router.get('/:id', getUserById);

export default router;
