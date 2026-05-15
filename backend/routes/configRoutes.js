import express from 'express';
import { getConfig, updateConfig } from '../controllers/configController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getConfig)
  .put(protect, authorizeRoles('Admin'), updateConfig);

export default router;
