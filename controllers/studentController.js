const Student = require('../models/Student');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().select('-password');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch students', error: err.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch student', error: err.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!updated) return res.status(404).json({ message: 'Student not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update student', error: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const studentDir = path.join(__dirname, '..', 'uploads', 'students', student._id.toString());
    if (fs.existsSync(studentDir)) {
      fs.rmSync(studentDir, { recursive: true, force: true });
    }

    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete student', error: err.message });
  }
};

exports.saveFaceEncoding = async (req, res) => {
  try {
    const { encoding, faceImagePath } = req.body;
    
    let relativePath = faceImagePath;
    if (path.isAbsolute(faceImagePath)) {
      relativePath = path.relative(path.join(__dirname, '..'), faceImagePath).replace(/\\/g, '/');
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { faceEncoding: encoding, faceImagePath: relativePath },
      { new: true }
    ).select('-password');

    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: 'Failed to save face encoding', error: err.message });
  }
};

exports.uploadFaceImage = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!req.file) return res.status(400).json({ message: 'No image file provided' });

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

    const pythonProcess = spawn('python', [
      path.join(__dirname, '..', 'encode_faces.py'),
      student._id.toString(),
      studentDir
    ]);

    pythonProcess.stdout.on('data', (data) => console.log(`[Python Encoding STDOUT]: ${data}`));
    pythonProcess.stderr.on('data', (data) => console.error(`[Python Encoding STDERR]: ${data}`));

    res.json({ message: 'Face image uploaded, encoding in progress...', student });
  } catch (err) {
    res.status(500).json({ message: 'Failed to upload face image', error: err.message });
  }
};
