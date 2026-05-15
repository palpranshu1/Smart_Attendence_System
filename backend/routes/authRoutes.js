import express from 'express';
import { registerUser, loginUser, getProfile, getTeachers, updateProfile, updatePassword } from '../controllers/authController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.route('/profile')
   .get(protect, getProfile)
   .put(protect, updateProfile);
router.put('/password', protect, updatePassword);
router.get('/teachers', protect, authorizeRoles('Admin'), getTeachers);

export default router;
