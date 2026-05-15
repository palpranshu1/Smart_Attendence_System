import express from 'express';
import { createSubject, getSubjects, addStudentsToSubject, getEnrolledSubjects, enrollSubject } from '../controllers/subjectController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorizeRoles('Admin'), createSubject)
  .get(protect, getSubjects);

router.post('/enroll', protect, authorizeRoles('Student', 'Admin'), enrollSubject);
router.get('/student/:studentId', protect, getEnrolledSubjects);

router.route('/:id/students')
  .put(protect, authorizeRoles('Admin', 'Teacher'), addStudentsToSubject);

export default router;
