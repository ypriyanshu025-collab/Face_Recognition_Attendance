const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const upload = require('../middleware/uploadMiddleware');

router.post('/register/student', upload.single('image'), authController.registerStudent);
router.post('/login/student', authController.loginStudent);
router.post('/login/admin', authController.loginAdmin);

module.exports = router;
