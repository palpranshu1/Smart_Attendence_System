import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Alert from '../models/Alert.js';

// @desc    Get dashboard summary statistics
// @route   GET /api/dashboard/summary
// @access  Admin / Teacher
export const getDashboardSummary = async (req, res) => {
  try {
    const stats = {};

    if (req.user.role === 'Admin') {
      stats.totalStudents = await User.countDocuments({ role: 'Student' });
      stats.totalTeachers = await User.countDocuments({ role: 'Teacher' });
      stats.totalSubjects = await Subject.countDocuments();
      stats.totalAlerts = await Alert.countDocuments({ isResolved: false });
    } else if (req.user.role === 'Teacher') {
      stats.mySubjects = await Subject.countDocuments({ teacher: req.user._id });
      // Note: fetching advanced specifics implies querying the Subject list
      const subjects = await Subject.find({ teacher: req.user._id });
      const subjectIds = subjects.map(s => s._id);
      stats.totalStudentsInMyClasses = await Subject.aggregate([
          { $match: { _id: { $in: subjectIds } } },
          { $project: { numStudents: { $size: '$students' } } },
          { $group: { _id: null, total: { $sum: '$numStudents' } } }
      ]).then(res => res[0]?.total || 0);

      stats.myAlerts = await Alert.countDocuments({ subject: { $in: subjectIds }, isResolved: false });
    } else {
       return res.status(403).json({ message: 'Not authorized for summary dashboard access' });
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
