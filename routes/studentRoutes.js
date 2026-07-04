const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', verifyToken, requireRole('admin'), studentController.getAllStudents);
router.get('/:id', verifyToken, studentController.getStudentById);
router.put('/:id', verifyToken, studentController.updateStudent);
router.delete('/:id', verifyToken, requireRole('admin'), studentController.deleteStudent);
router.post('/:id/face-encoding', studentController.saveFaceEncoding); // Public for python service
router.post('/:id/upload-image', verifyToken, upload.single('image'), studentController.uploadFaceImage);

module.exports = router;
