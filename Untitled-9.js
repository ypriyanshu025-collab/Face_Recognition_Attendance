const Attendance = require('../models/Attendance');

exports.markAttendance = async (req, res) => {
  try {
    const { studentId } = req.body;
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().split(' ')[0];

    const existing = await Attendance.findOne({ studentId, date });
    if (existing) return res.status(200).json({ message: 'Already marked today', attendance: existing });

    const record = await Attendance.create({ studentId, date, time, status: 'present' });
    res.status(201).json({ message: 'Attendance marked', attendance: record });
  } catch (err) {
    res.status(500).json({ message: 'Failed to mark attendance', error: err.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  const { date, studentId } = req.query;
  const filter = {};
  if (date) filter.date = date;
  if (studentId) filter.studentId = studentId;

  const records = await Attendance.find(filter).populate('studentId', 'name roll email').sort({ date: -1 });
  res.json(records);
};

exports.getStudentAttendance = async (req, res) => {
  const records = await Attendance.find({ studentId: req.params.id }).sort({ date: -1 });
  res.json(records);
};