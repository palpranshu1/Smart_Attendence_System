import express from 'express';
import { getStudentPrediction } from '../controllers/predictorController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:studentId', protect, getStudentPrediction);

export default router;
