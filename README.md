# Face Recognition Attendance System

A full-stack attendance management system using face recognition technology built with Node.js, React, and Python.

## Features

- **Face Recognition Authentication**: Verify attendance using facial recognition
- **Admin Dashboard**: Manage students and monitor attendance records  
- **Student Portal**: Check personal attendance and participate in verification
- **Real-time Updates**: Live attendance tracking
- **Local JSON Database Fallback**: Works without MongoDB setup

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** (optional - uses JSON database fallback)
- **Python** for face encoding/recognition (face_recognition, OpenCV)
- **JWT** for authentication
- **Bcrypt** for password hashing

### Frontend
- **React** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls

## Project Structure

```
attendance/
├── src/                    # React frontend source
│   ├── components/         # React components
│   └── pages/              # Page components
├── controllers/            # Route controllers
├── models/                 # Database models
├── routes/                 # API routes
├── middleware/             # Express middleware
├── encode_faces.py         # Face encoding script
├── attendance_cam.py       # Camera/attendance module
├── server.js               # Express server
├── vite.config.js          # Vite configuration
└── package.json            # Dependencies
```

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- Python 3.7+
- npm or yarn

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Python dependencies (if using face recognition)
pip install opencv-python face_recognition numpy
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/face_attendance
JWT_SECRET=your_secret_key_here
```

### 3. Run the Application

**Development Mode (Backend + Frontend):**
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend dev server on `http://localhost:5173`

**Production Build:**
```bash
npm run build
npm run start
```

## Available Scripts

- `npm run dev` - Start both backend and frontend in development mode
- `npm run dev:backend` - Start only backend with nodemon
- `npm run dev:frontend` - Start only frontend with Vite
- `npm run build` - Build frontend for production

## Login Credentials

### Admin Account
- **Email**: `admin@attendance.com`
- **Role**: Administrator (manage students, view all attendance)

### Test Student
- **Email**: `Priyan@gmail.com`
- **Roll**: `1JB23EE018`
- **Department**: Electronics & Communication

**Note**: Passwords are hashed and stored securely. Initialize with your own credentials through the registration flow.

## Database

### Local JSON Database
The application uses a JSON database (`db.json`) by default when MongoDB is not available. This includes:
- Admin accounts
- Student records
- Attendance logs

### MongoDB Setup (Optional)
To use MongoDB instead:
1. Install and run MongoDB locally
2. Update `MONGO_URI` in `.env`
3. The application will automatically sync with MongoDB

## Face Recognition Setup

To use the face recognition feature:

1. **Capture student images** during registration
2. **Encode faces** using the Python script:
   ```bash
   python encode_faces.py
   ```
3. **Verify attendance** using the camera input

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register-student` - Register new student

### Attendance
- `GET /api/attendance/` - Get all attendance records
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/user/:userId` - Get user attendance

### Students
- `GET /api/students/` - List all students
- `POST /api/students/` - Create new student

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Error
The application will automatically fallback to JSON database. Check `.env` for correct MongoDB URI.

### Face Recognition Issues
- Ensure good lighting when capturing student photos
- Use clear, frontal face images
- Python and face_recognition module properly installed

## Future Enhancements

- [ ] Real-time face detection with webcam
- [ ] Email notifications for attendance
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and reporting
- [ ] Bulk student import
- [ ] Automated daily attendance reports

## License

MIT License - feel free to use this project for your institution

## Contact & Support

For issues or questions, please open an issue in the repository.

---

**Happy Tracking!** 📚✨
