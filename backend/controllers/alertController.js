import Alert from '../models/Alert.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import { sendLowAttendanceEmail } from '../utils/emailSender.js';

// @desc    Create an alert and send email (called automatically or manually)
// @route   POST /api/alerts
// @access  Teacher / Admin
export const createAlert = async (req, res) => {
  try {
    const { studentId, subjectId, percentage } = req.body;

    const student = await User.findById(studentId);
    const subject = await Subject.findById(subjectId);

    if (!student || !subject) {
      return res.status(404).json({ message: 'Student or Subject not found' });
    }

    // Insert alert into DB
    const alert = await Alert.create({
      student: studentId,
      subject: subjectId,
      attendancePercentage: percentage,
      message: `Your attendance in ${subject.name} is ${percentage}%, which is below the safe limit.`
    });

    // Send Email
    await sendLowAttendanceEmail({
      to: student.email,
      studentName: student.name,
      subjectName: subject.name,
      percentage
    });

    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active alerts for a student
// @route   GET /api/alerts/:studentId
// @access  Student / Admin
export const getStudentAlerts = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (req.user.role === 'Student' && req.user._id.toString() !== studentId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    const alerts = await Alert.find({ student: studentId, isResolved: false }).populate('subject', 'name code').sort('-createdAt');
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// HELPER: Reconcile alerts automatically when attendance changes
export const reconcileAlerts = async (studentId, subjectId) => {
  try {
    const mongoose = (await import('mongoose')).default;
    const Attendance = (await import('../models/Attendance.js')).default;
    const AlertModel = (await import('../models/Alert.js')).default;
    const SubjectModel = (await import('../models/Subject.js')).default;
    const UserModel = (await import('../models/User.js')).default;
    
    const records = await Attendance.find({ student: studentId, subject: subjectId });
    if (records.length === 0) return;

    const total = records.length;
    const presentCount = records.filter(r => r.status === 'Present').length;
    const percentage = (presentCount / total) * 100;

    const ConfigModel = (await import('../models/Config.js')).default;
    const configDoc = await ConfigModel.findOne();
    const targetPercentage = configDoc ? configDoc.targetPercentage : 75;

    if (percentage < targetPercentage) {
       // Check if unresolved alert already exists
       const existingAlert = await AlertModel.findOne({ student: studentId, subject: subjectId, isResolved: false });
       if (!existingAlert) {
          const student = await UserModel.findById(studentId);
          const subject = await SubjectModel.findById(subjectId);
          
          await AlertModel.create({
            student: studentId,
            subject: subjectId,
            attendancePercentage: percentage.toFixed(2),
            message: `Your attendance in ${subject.name} has fallen to ${percentage.toFixed(2)}%, which is below the safe limit.`
          });
          
          await sendLowAttendanceEmail({
            to: student.email,
            studentName: student.name,
            subjectName: subject.name,
            percentage: percentage.toFixed(2)
          });
       }
    } else {
       // Resolve any active alerts
       await AlertModel.updateMany(
         { student: studentId, subject: subjectId, isResolved: false },
         { $set: { isResolved: true } }
       );
    }
  } catch (error) {
    console.error('Error reconciling alerts:', error);
  }
};
