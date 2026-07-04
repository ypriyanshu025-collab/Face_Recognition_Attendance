import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../App';
import { 
  Users, Calendar, CheckCircle, Camera, Trash2, Plus, 
  Search, RefreshCw, X, ShieldAlert, Monitor, VideoOff 
} from 'lucide-react';

export default function AdminDashboard() {
  const { token } = useContext(AuthContext);
  
  // Dashboard states
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [camRunning, setCamRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRoll, setNewRoll] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newDept, setNewDept] = useState('Computer Science');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // Browser webcam states
  const [showWebcam, setShowWebcam] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const videoRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  // Fetch all students, attendance logs, and camera status
  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [stdRes, attRes, camRes] = await Promise.all([
        fetch('/api/students', { headers }),
        fetch(`/api/attendance?date=${dateFilter}`, { headers }),
        fetch('/api/attendance/cam-status', { headers })
      ]);

      if (stdRes.ok) setStudents(await stdRes.json());
      if (attRes.ok) setAttendance(await attRes.json());
      if (camRes.ok) {
        const camData = await camRes.json();
        setCamRunning(camData.running);
      }
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll camera status and logs every 5 seconds for real-time updates
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [dateFilter]);

  // Toggle backend Webcam face recognition camera script
  const toggleWebcam = async () => {
    try {
      const endpoint = camRunning ? '/api/attendance/stop-cam' : '/api/attendance/start-cam';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setCamRunning(!camRunning);
      } else {
        alert(data.message || "Failed to toggle camera script");
      }
    } catch (err) {
      alert("Error toggling camera: " + err.message);
    }
  };

  // Delete student
  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student and all their data?")) return;
    try {
      const response = await fetch(`/api/students/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchData();
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete student");
      }
    } catch (err) {
      alert("Error deleting student: " + err.message);
    }
  };

  // Browser Webcam utilities
  const startBrowserCamera = async () => {
    try {
      setActionError('');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      setCameraStream(stream);
      setShowWebcam(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 150);
    } catch (err) {
      setActionError("Could not access camera: " + err.message);
    }
  };

  const stopBrowserCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraStream(null);
    setShowWebcam(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      // Mirror the photo representation
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        const file = new File([blob], "captured_face.jpg", { type: "image/jpeg" });
        setImageFile(file);
        setImagePreview(URL.createObjectURL(blob));
        stopBrowserCamera();
      }, 'image/jpeg');
    }
  };

  // Handle file select
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      stopBrowserCamera();
    }
  };

  // Submit student registration form
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setActionError("Please upload or capture a profile photo for face encoding!");
      return;
    }
    
    setActionError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', newName);
      formData.append('roll', newRoll);
      formData.append('email', newEmail);
      formData.append('password', newPassword);
      formData.append('department', newDept);
      formData.append('image', imageFile);

      const response = await fetch('/api/auth/register/student', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Reset states
      setNewName('');
      setNewRoll('');
      setNewEmail('');
      setNewPassword('');
      setNewDept('Computer Science');
      setImageFile(null);
      setImagePreview(null);
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Stats calculation
  const totalStudents = students.length;
  const markedToday = attendance.length;
  const rateToday = totalStudents > 0 ? Math.round((markedToday / totalStudents) * 100) : 0;

  // Filter students based on query
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.roll.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto w-full space-y-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-md gap-6 shadow-xl">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
            Dashboard Panel
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium">
            Register students, track real-time attendance, and toggle face camera recognition.
          </p>
        </div>
        
        {/* Toggle webcam control button */}
        <button
          onClick={toggleWebcam}
          className={`flex items-center space-x-2.5 px-6 py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all duration-300 shadow-lg ${
            camRunning 
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/10' 
              : 'bg-gradient-to-r from-indigo-500 to-cyan-500 hover:scale-[1.02] text-white shadow-indigo-500/10'
          }`}
        >
          {camRunning ? (
            <>
              <VideoOff className="w-5 h-5" />
              <span>Stop Face Recognition Cam</span>
            </>
          ) : (
            <>
              <Monitor className="w-5 h-5" />
              <span>Start Face Recognition Cam</span>
            </>
          )}
        </button>
      </div>

      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex items-center space-x-4 shadow-md">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold tracking-wider uppercase">Total Students</p>
            <h3 className="text-2xl font-black text-white mt-1">{totalStudents}</h3>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex items-center space-x-4 shadow-md">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold tracking-wider uppercase">Marked Today</p>
            <h3 className="text-2xl font-black text-white mt-1">{markedToday}</h3>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex items-center space-x-4 shadow-md">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold tracking-wider uppercase">Attendance Rate</p>
            <h3 className="text-2xl font-black text-white mt-1">{rateToday}%</h3>
          </div>
        </div>
      </div>

      {/* Main Grid: Student List & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Student List (Left, 7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/30 border border-white/5 rounded-3xl p-6 backdrop-blur-md space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <h3 className="font-extrabold text-lg text-white">Registered Students</h3>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center space-x-1.5 bg-indigo-500 hover:bg-indigo-600 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Enroll Student</span>
            </button>
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or roll..."
              className="w-full bg-slate-950/40 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20"
            />
          </div>

          {/* Student Table */}
          <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/20">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 font-bold border-b border-white/5">
                  <th className="p-4">Student</th>
                  <th className="p-4">Roll No</th>
                  <th className="p-4">Dept</th>
                  <th className="p-4">Face Scan</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map(student => (
                    <tr key={student._id} className="hover:bg-slate-900/20 transition duration-150">
                      <td className="p-4 flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 overflow-hidden flex items-center justify-center text-slate-400 shrink-0">
                          {student.faceImagePath ? (
                            <img src={`/${student.faceImagePath}`} alt="" className="w-full h-full object-cover" />
                          ) : (
                            student.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-100">{student.name}</p>
                          <p className="text-[10px] text-slate-500">{student.email}</p>
                        </div>
                      </td>
                      <td className="p-4 font-mono font-medium">{student.roll}</td>
                      <td className="p-4 font-medium text-slate-400">{student.department}</td>
                      <td className="p-4">
                        {student.faceEncoding && student.faceEncoding.length > 0 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                            Encoded
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => deleteStudent(student._id)}
                          className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-500 font-semibold">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attendance Logs (Right, 5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/30 border border-white/5 rounded-3xl p-6 backdrop-blur-md space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <h3 className="font-extrabold text-lg text-white">Attendance Logs</h3>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/20 max-h-[460px] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/60 text-slate-400 font-bold border-b border-white/5 sticky top-0">
                  <th className="p-4">Student</th>
                  <th className="p-4">Time</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {attendance.length > 0 ? (
                  attendance.map(record => (
                    <tr key={record._id} className="hover:bg-slate-900/20 transition duration-150">
                      <td className="p-4">
                        <p className="font-bold text-slate-100">{record.studentId?.name || 'Deleted Student'}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{record.studentId?.roll || 'N/A'}</p>
                      </td>
                      <td className="p-4 font-mono font-medium text-slate-400">{record.time}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 uppercase tracking-wide">
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="p-8 text-center text-slate-500 font-semibold">
                      No records for this date.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-xl p-6 md:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => { setShowAddModal(false); stopBrowserCamera(); }}
              className="absolute top-6 right-6 text-slate-500 hover:text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-xl font-extrabold text-white">Enroll New Student</h3>
              <p className="text-slate-400 text-xs mt-1">
                Enter student details and upload or capture their face image.
              </p>
            </div>

            {actionError && (
              <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-xl text-xs">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <p className="font-semibold">{actionError}</p>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Roll Number</label>
                  <input
                    type="text"
                    required
                    value={newRoll}
                    onChange={(e) => setNewRoll(e.target.value)}
                    placeholder="12345"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Science">Information Science</option>
                  <option value="Electronics & Communication">Electronics & Communication</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Civil Engineering">Civil Engineering</option>
                </select>
              </div>

              {/* Photo Input (Webcam or File upload) */}
              <div className="space-y-3">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Face Photo for Scan</label>
                
                {/* Camera / Capture Section */}
                {showWebcam ? (
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black aspect-video max-w-sm mx-auto flex items-center justify-center shadow-inner">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-xl text-xs shadow-md"
                      >
                        Capture Snapshot
                      </button>
                      <button
                        type="button"
                        onClick={stopBrowserCamera}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 px-4 rounded-xl text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/40 p-4 rounded-2xl border border-white/5">
                    {/* Preview avatar */}
                    <div className="w-20 h-20 rounded-2xl border border-white/10 overflow-hidden bg-slate-900 shrink-0 flex items-center justify-center text-slate-500 shadow-inner">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Face Scan" className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-6 h-6 text-slate-600" />
                      )}
                    </div>
                    
                    {/* Capture button or Upload */}
                    <div className="space-y-2 flex-1 w-full text-center sm:text-left">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          onClick={startBrowserCamera}
                          className="flex-1 flex items-center justify-center space-x-1 bg-slate-850 hover:bg-slate-800 border border-white/10 text-slate-300 font-bold px-3 py-2 rounded-xl text-xs"
                        >
                          <Camera className="w-4 h-4" />
                          <span>Use Live Camera</span>
                        </button>
                        
                        <label className="flex-1 flex items-center justify-center cursor-pointer bg-slate-850 hover:bg-slate-800 border border-white/10 text-slate-300 font-bold px-3 py-2 rounded-xl text-xs">
                          <span>Upload Image</span>
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </label>
                      </div>
                      <p className="text-[10px] text-slate-500">Supported formats: JPG, PNG. Make sure face is clear.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex space-x-3 border-t border-white/5 pt-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:scale-[1.01] transition-transform text-white font-bold py-3 rounded-xl text-xs active:scale-95 shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Registering...' : 'Enroll & Process Face'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); stopBrowserCamera(); }}
                  className="bg-slate-850 hover:bg-slate-800 border border-white/5 text-slate-300 font-bold px-5 py-3 rounded-xl text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
