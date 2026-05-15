import express from 'express';
import { createAlert, getStudentAlerts } from '../controllers/alertController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorizeRoles('Teacher', 'Admin'), createAlert);
router.get('/:studentId', protect, getStudentAlerts);

export default router;
