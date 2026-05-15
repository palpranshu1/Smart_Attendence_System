import Attendance from '../models/Attendance.js';
import Subject from '../models/Subject.js';
import Config from '../models/Config.js';

// Math Helper
const calculateClasses = (T, A, target) => {
  const targetScaled = target;
  let x = (targetScaled * T - 100 * A) / (100 - targetScaled);
  return Math.ceil(x);
};

const calculateBunks = (T, A, target) => {
  const targetScaled = target;
  let x = (100 * A - targetScaled * T) / targetScaled;
  return Math.floor(x);
};

// @desc    Get attendance predictions for summary dashboard
// @route   GET /api/predictor/:studentId
// @access  Student / Admin
export const getStudentPrediction = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (req.user.role === 'Student' && req.user._id.toString() !== studentId) {
      return res.status(403).json({ message: 'Unauthorized access to predictions' });
    }

    const configDoc = await Config.findOne();
    const TARGET_PERCENTAGE = configDoc ? configDoc.targetPercentage : 75;

    const subjects = await Subject.find({ students: studentId });
    const attendanceRecords = await Attendance.find({ student: studentId });

    let summary = {};
    subjects.forEach(sub => {
      summary[sub._id] = { name: sub.name, code: sub.code, T: 0, A: 0 };
    });

    attendanceRecords.forEach(rec => {
      const subId = rec.subject.toString();
      if (summary[subId]) {
        summary[subId].T += 1;
        if (rec.status === 'Present') summary[subId].A += 1;
      }
    });

    const results = Object.keys(summary).map(subId => {
      let { name, code, T, A } = summary[subId];
      if (T === 0) {
        return { subjectId: subId, name, code, T, A, percentage: 100, status: 'SAFE', recommendation: 'No classes yet.' };
      }

      let percentage = (A / T) * 100;
      let status = 'SAFE';
      let recommendation = '';

      if (percentage < TARGET_PERCENTAGE) {
        status = 'UNSAFE';
        let need = calculateClasses(T, A, TARGET_PERCENTAGE);
        recommendation = `Attend the next ${need} classes continuously to reach ${TARGET_PERCENTAGE}%.`;
      } else if (percentage === TARGET_PERCENTAGE) {
        status = 'RISK';
        recommendation = `You are exactly at ${TARGET_PERCENTAGE}%. Do not miss the next class.`;
      } else {
        let bunks = calculateBunks(T, A, TARGET_PERCENTAGE);
        status = bunks === 0 ? 'RISK' : 'SAFE';
        recommendation = bunks === 0 
          ? `You cannot miss any classes without dropping below ${TARGET_PERCENTAGE}%.` 
          : `You can safely miss the next ${bunks} classes.`;
      }

      return {
        subjectId: subId, name, code, T, A, percentage: Number(percentage.toFixed(1)), status, recommendation
      };
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
