import Attendance from '../models/Attendance.js';
import Subject from '../models/Subject.js';
import { reconcileAlerts } from './alertController.js';

// @desc    Mark attendance
// @route   POST /api/attendance/mark
// @access  Teacher
export const markAttendance = async (req, res) => {
  try {
    const { subjectId, date, studentsData } = req.body;
    // studentsData should be an array like: [{ studentId, status: 'Present' }, ...]

    const subject = await Subject.findById(subjectId);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    if (subject.teacher.toString() !== req.user._id.toString()) {
       return res.status(403).json({ message: 'Not authorized for this subject' });
    }

    const attendanceRecords = [];

    for (let record of studentsData) {
      // Check if already exists for this date
      const existing = await Attendance.findOne({
        subject: subjectId,
        student: record.studentId,
        date: new Date(date).setHours(0,0,0,0) // Normalize date
      });

      if (existing) {
        existing.status = record.status;
        await existing.save();
        attendanceRecords.push(existing);
      } else {
        const newRecord = await Attendance.create({
          subject: subjectId,
          student: record.studentId,
          teacher: req.user._id,
          date: new Date(date).setHours(0,0,0,0),
          status: record.status
        });
        attendanceRecords.push(newRecord);
      }
    }

    // Trigger reconciliation per student
    for (let record of studentsData) {
       await reconcileAlerts(record.studentId, subjectId);
    }

    res.status(200).json({ message: 'Attendance marked successfully', count: attendanceRecords.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance for a specific student in a subject
// @route   GET /api/attendance/student/:studentId
// @access  Student / Admin / Teacher
export const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { subjectId } = req.query;

    let query = { student: studentId };
    if (subjectId) {
       query.subject = subjectId;
    }

    // Role Checks
    if (req.user.role === 'Student' && req.user._id.toString() !== studentId) {
      return res.status(403).json({ message: 'You can only view your own attendance' });
    }

    const records = await Attendance.find(query)
        .populate('subject', 'name code')
        .populate('teacher', 'name')
        .sort('-date');

    const summary = {};
    records.forEach(rec => {
      const subId = rec.subject._id.toString();
      if (!summary[subId]) {
        summary[subId] = {
           subject: rec.subject,
           total: 0,
           present: 0,
           absent: 0
        };
      }
      summary[subId].total += 1;
      if (rec.status === 'Present') summary[subId].present += 1;
      else summary[subId].absent += 1;
      
      summary[subId].percentage = ((summary[subId].present / summary[subId].total) * 100).toFixed(2);
    });

    res.json({ records, summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all attendance records for a given subject (for teachers to edit/delete)
// @route   GET /api/attendance/subject/:subjectId
// @access  Teacher / Admin
export const getSubjectAttendance = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { date } = req.query;

    const subject = await Subject.findById(subjectId);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    
    // Auth validation
    if (req.user.role === 'Teacher' && subject.teacher.toString() !== req.user._id.toString()) {
       return res.status(403).json({ message: 'Unauthorized access' });
    }

    let query = { subject: subjectId };
    
    if (date) {
      // Must exactly match the normalized start of the date
      query.date = new Date(date).setHours(0,0,0,0);
    }

    const records = await Attendance.find(query).populate('student', 'name email').sort('-date');
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Edit specific attendance record
// @route   PUT /api/attendance/:id
// @access  Teacher / Admin
export const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, date } = req.body;

    const record = await Attendance.findById(id);
    if (!record) return res.status(404).json({ message: 'Record not found' });

    // Authorization check
    if (req.user.role === 'Teacher' && record.teacher.toString() !== req.user._id.toString()) {
       return res.status(403).json({ message: 'Unauthorized to edit this record' });
    }

    if (status) record.status = status;
    if (date) record.date = new Date(date).setHours(0,0,0,0);

    const updated = await record.save();

    // Trigger reconciliation due to edit
    await reconcileAlerts(record.student, record.subject);
    
    res.json({ message: 'Attendance updated successfully', updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Teacher / Admin
export const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await Attendance.findById(id);
    if (!record) return res.status(404).json({ message: 'Record not found' });

    if (req.user.role === 'Teacher' && record.teacher.toString() !== req.user._id.toString()) {
       return res.status(403).json({ message: 'Unauthorized to delete this record' });
    }

    await record.deleteOne();
    
    // Trigger reconciliation due to delete
    await reconcileAlerts(record.student, record.subject);

    res.json({ message: 'Attendance record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
