require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const Admin = require('./models/Admin');

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploads folder as static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/', (req, res) => res.send('Face Attendance API running'));

const PORT = process.env.PORT || 5000;

const seedAdmin = async () => {
  try {
    const defaultEmail = 'admin@attendance.com';
    const normalizedEmail = defaultEmail.toLowerCase();
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const existingAdmin = await Admin.findOne({ email: normalizedEmail });

    if (!existingAdmin) {
      await Admin.create({
        name: 'System Admin',
        email: normalizedEmail,
        password: hashedPassword
      });
      console.log('-----------------------------------------');
      console.log('Seeded default admin user successfully:');
      console.log('Email: admin@attendance.com');
      console.log('Password: admin123');
      console.log('-----------------------------------------');
    } else {
      const isDefaultPassword = await bcrypt.compare('admin123', existingAdmin.password);
      if (!isDefaultPassword) {
        await Admin.findByIdAndUpdate(existingAdmin._id, {
          $set: {
            email: normalizedEmail,
            password: hashedPassword
          }
        }, { new: true });
        console.log('Updated default admin password to admin123');
      }
    }
  } catch (error) {
    console.error('Error seeding admin user:', error);
  }
};

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/face_attendance', {
    serverSelectionTimeoutMS: 3000
  })
  .then(async () => {
    console.log('MongoDB connected');
    await seedAdmin();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(async (err) => {
    console.error('MongoDB connection error:', err.message);
    console.log('MongoDB is not running. Initializing Local JSON Database fallback...');
    
    // Enable local JSON DB fallback
    require('./models/dbFallback').enableFallback();
    
    await seedAdmin();
    app.listen(PORT, () => console.log(`Server running on port ${PORT} (Local JSON DB Fallback)`));
  });