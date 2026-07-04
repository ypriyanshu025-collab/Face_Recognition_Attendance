const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

router.post('/mark', attendanceController.markAttendance); // called by python detection script
router.get('/', verifyToken, requireRole('admin'), attendanceController.getAllAttendance);
router.get('/student/:id', verifyToken, attendanceController.getStudentAttendance);

// Camera management routes (admin only)
router.post('/start-cam', verifyToken, requireRole('admin'), attendanceController.startCamAttendance);
router.post('/stop-cam', verifyToken, requireRole('admin'), attendanceController.stopCamAttendance);
router.get('/cam-status', verifyToken, requireRole('admin'), attendanceController.getCamStatus);

module.exports = router;
