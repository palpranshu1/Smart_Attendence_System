import express from 'express';
import { markAttendance, getStudentAttendance, updateAttendance, deleteAttendance, getSubjectAttendance } from '../controllers/attendanceController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/mark', protect, authorizeRoles('Teacher'), markAttendance);
router.get('/student/:studentId', protect, getStudentAttendance);
router.get('/subject/:subjectId', protect, authorizeRoles('Teacher', 'Admin'), getSubjectAttendance);

router.route('/:id')
  .put(protect, authorizeRoles('Teacher', 'Admin'), updateAttendance)
  .delete(protect, authorizeRoles('Teacher', 'Admin'), deleteAttendance);

export default router;
