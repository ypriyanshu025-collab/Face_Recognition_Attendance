const Attendance = require('../models/Attendance');
const { spawn } = require('child_process');
const path = require('path');

let activeCamProcess = null;

exports.markAttendance = async (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      return res.status(400).json({ message: 'studentId is required' });
    }

    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().split(' ')[0];

    const existing = await Attendance.findOne({ studentId, date });
    if (existing) {
      return res.status(200).json({ message: 'Already marked today', attendance: existing });
    }

    const record = await Attendance.create({ studentId, date, time, status: 'present' });
    res.status(201).json({ message: 'Attendance marked successfully', attendance: record });
  } catch (err) {
    res.status(500).json({ message: 'Failed to mark attendance', error: err.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const { date, studentId } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (studentId) filter.studentId = studentId;

    const records = await Attendance.find(filter)
      .populate('studentId', 'name roll email department')
      .sort({ date: -1, time: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve attendance logs', error: err.message });
  }
};

exports.getStudentAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.id }).sort({ date: -1, time: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve student attendance', error: err.message });
  }
};

exports.startCamAttendance = async (req, res) => {
  if (activeCamProcess) {
    return res.status(400).json({ message: 'Webcam attendance is already running' });
  }

  const scriptPath = path.join(__dirname, '..', 'attendance_cam.py');
  
  activeCamProcess = spawn('python', [scriptPath], {
    env: { ...process.env, PYTHONUNBUFFERED: '1' }
  });

  activeCamProcess.stdout.on('data', (data) => {
    console.log(`[Camera STDOUT]: ${data}`);
  });

  activeCamProcess.stderr.on('data', (data) => {
    console.error(`[Camera STDERR]: ${data}`);
  });

  activeCamProcess.on('close', (code) => {
    console.log(`[Camera Process] exited with code ${code}`);
    activeCamProcess = null;
  });

  res.json({ message: 'Webcam attendance started successfully' });
};

exports.stopCamAttendance = async (req, res) => {
  if (!activeCamProcess) {
    return res.status(400).json({ message: 'Webcam attendance is not running' });
  }

  // Under Windows, taskkill is sometimes required to kill process trees properly
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', activeCamProcess.pid, '/f', '/t']);
    } else {
      activeCamProcess.kill('SIGINT');
    }
  } catch (e) {
    console.error('Error killing process:', e);
  }

  activeCamProcess = null;
  res.json({ message: 'Webcam attendance stopped successfully' });
};

exports.getCamStatus = async (req, res) => {
  res.json({ running: activeCamProcess !== null });
};
