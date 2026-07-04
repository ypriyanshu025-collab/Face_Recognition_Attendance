const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const Student = require('../models/Student');
const Admin = require('../models/Admin');

function signToken(user, role) {
  return jwt.sign({ id: user._id, role }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '7d' });
}

exports.registerStudent = async (req, res) => {
  try {
    const { name, roll, email, password, department } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    
    const existingEmail = await Student.findOne({ email: normalizedEmail });
    if (existingEmail) return res.status(400).json({ message: 'Email already registered' });
    
    const existingRoll = await Student.findOne({ roll });
    if (existingRoll) return res.status(400).json({ message: 'Roll number already registered' });

    const hashed = await bcrypt.hash(password, 10);
    
    const student = await Student.create({ 
      name, 
      roll, 
      email: normalizedEmail,
      password: hashed,
      department 
    });

    if (req.file) {
      const studentDir = path.join(__dirname, '..', 'uploads', 'students', student._id.toString());
      if (!fs.existsSync(studentDir)) {
        fs.mkdirSync(studentDir, { recursive: true });
      }
      
      const fileExt = path.extname(req.file.originalname);
      const newFileName = `profile${fileExt}`;
      const newFilePath = path.join(studentDir, newFileName);
      
      fs.renameSync(req.file.path, newFilePath);
      
      const relativePath = `uploads/students/${student._id.toString()}/${newFileName}`;
      student.faceImagePath = relativePath;
      await student.save();

      // Spawn python face encoding script
      const pythonProcess = spawn('python', [
        path.join(__dirname, '..', 'encode_faces.py'),
        student._id.toString(),
        studentDir
      ]);

      pythonProcess.stdout.on('data', (data) => {
        console.log(`[Python Encoding STDOUT]: ${data}`);
      });

      pythonProcess.stderr.on('data', (data) => {
        console.error(`[Python Encoding STDERR]: ${data}`);
      });
    }

    const token = signToken(student, 'student');
    res.status(201).json({ 
      token, 
      user: { 
        id: student._id, 
        name: student.name, 
        email: student.email,
        roll: student.roll,
        department: student.department,
        faceImagePath: student.faceImagePath
      } 
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const student = await Student.findOne({ email: normalizedEmail });
    if (!student) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, student.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = signToken(student, 'student');
    res.json({ 
      token, 
      user: { 
        id: student._id, 
        name: student.name, 
        email: student.email,
        roll: student.roll,
        department: student.department,
        faceImagePath: student.faceImagePath,
        hasFaceEncoding: student.faceEncoding && student.faceEncoding.length > 0
      } 
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const admin = await Admin.findOne({ email: normalizedEmail });
    if (!admin) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = signToken(admin, 'admin');
    res.json({ token, user: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};
