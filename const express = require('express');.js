const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const {
  markAttendance,
  getAllAttendance,
  getStudentAttendance,
} = require('../controllers/attendanceController');

router.post('/mark', markAttendance); // called by python detection script
router.get('/', verifyToken, requireRole('admin'), getAllAttendance);
router.get('/student/:id', verifyToken, getStudentAttendance);

module.exports = router;