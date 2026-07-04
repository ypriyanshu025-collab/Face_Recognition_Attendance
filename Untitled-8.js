const Student = require('../models/Student');

exports.getAllStudents = async (req, res) => {
  const students = await Student.find().select('-password');
  res.json(students);
};

exports.getStudentById = async (req, res) => {
  const student = await Student.findById(req.params.id).select('-password');
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json(student);
};

exports.updateStudent = async (req, res) => {
  const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
  if (!updated) return res.status(404).json({ message: 'Student not found' });
  res.json(updated);
};

exports.deleteStudent = async (req, res) => {
  const deleted = await Student.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Student not found' });
  res.json({ message: 'Student deleted' });
};

// Called by the Python service (or an internal route) after encoding is generated
exports.saveFaceEncoding = async (req, res) => {
  const { encoding, faceImagePath } = req.body;
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    { faceEncoding: encoding, faceImagePath },
    { new: true }
  ).select('-password');
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json(student);
};