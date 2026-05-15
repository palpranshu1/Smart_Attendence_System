import Subject from '../models/Subject.js';
import User from '../models/User.js';

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Admin
export const createSubject = async (req, res) => {
  try {
    const { name, code, teacherId, students } = req.body;
    const subjectExists = await Subject.findOne({ code });

    if (subjectExists) {
      return res.status(400).json({ message: 'Subject with this code already exists' });
    }

    const subject = await Subject.create({
      name,
      code,
      teacher: teacherId,
      students: students || []
    });

    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all subjects (All for students to view, or specific ones depending on what we want)
// @route   GET /api/subjects
// @access  Private
export const getSubjects = async (req, res) => {
  try {
    let subjects = [];
    if (req.user.role === 'Admin') {
      subjects = await Subject.find().populate('teacher', 'name email').populate('students', 'name email');
    } else if (req.user.role === 'Teacher') {
      subjects = await Subject.find({ teacher: req.user._id }).populate('students', 'name email');
    } else {
      // Return ALL subjects for student to browse and enroll
      subjects = await Subject.find().populate('teacher', 'name email');
    }
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get enrolled subjects for a student
// @route   GET /api/subjects/student/:studentId
// @access  Student / Admin
export const getEnrolledSubjects = async (req, res) => {
  try {
    const { studentId } = req.params;
    const subjects = await Subject.find({ students: studentId }).populate('teacher', 'name email');
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Enroll a student into a subject
// @route   POST /api/subjects/enroll
// @access  Student
export const enrollSubject = async (req, res) => {
  try {
    const { studentId, subjectId } = req.body;
    
    // Ensure only student can enroll themselves unless admin
    if (req.user.role === 'Student' && req.user._id.toString() !== studentId) {
       return res.status(403).json({ message: 'Unauthorized enrollment' });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    if (subject.students.includes(studentId)) {
      return res.status(400).json({ message: 'Already enrolled in this subject' });
    }

    subject.students.push(studentId);
    await subject.save();

    res.json({ message: 'Enrolled successfully', subject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add students to subject
// @route   PUT /api/subjects/:id/students
// @access  Admin / Teacher
export const addStudentsToSubject = async (req, res) => {
  try {
    const { studentIds } = req.body;
    const subject = await Subject.findById(req.params.id);

    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    subject.students = [...new Set([...subject.students.map(id => id.toString()), ...studentIds])];
    await subject.save();

    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
