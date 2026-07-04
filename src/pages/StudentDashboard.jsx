import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { Award, Calendar, CheckCircle2, UserCheck, ShieldCheck } from 'lucide-react';

export default function StudentDashboard() {
  const { token, user } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentLogs = async () => {
      try {
        const response = await fetch(`/api/attendance/student/${user.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setLogs(data);
        }
      } catch (err) {
        console.error("Error loading student logs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentLogs();
  }, [user.id]);

  // Assuming a standard semester of 45 active days for demonstration
  const totalSemesterDays = 45;
  const daysAttended = logs.length;
  const attendanceRate = totalSemesterDays > 0 ? Math.min(100, Math.round((daysAttended / totalSemesterDays) * 100)) : 0;

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto w-full space-y-10">
      {/* Top Welcome Section */}
      <div className="relative overflow-hidden bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-md shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Glow behind */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl -z-10"></div>
        
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-2xl border-2 border-indigo-500/30 overflow-hidden bg-slate-800 flex items-center justify-center text-slate-500 shadow-lg shrink-0">
            {user?.faceImagePath ? (
              <img 
                src={`/${user.faceImagePath}`} 
                alt="Profile" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80';
                }}
              />
            ) : (
              <span className="text-3xl font-black text-slate-400">{user?.name.charAt(0)}</span>
            )}
          </div>
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl font-extrabold text-white">{user?.name}</h2>
              {user?.hasFaceEncoding && (
                <div className="text-indigo-400 flex items-center" title="Face Scan Verified">
                  <ShieldCheck className="w-5 h-5 fill-indigo-400/10" />
                </div>
              )}
            </div>
            <p className="text-slate-400 text-sm mt-1 font-semibold tracking-wide uppercase font-mono">
              Roll No: {user?.roll || 'N/A'}
            </p>
            <p className="text-xs text-indigo-300 font-medium mt-0.5">
              {user?.department || 'Department of Engineering'}
            </p>
          </div>
        </div>

        {user?.hasFaceEncoding ? (
          <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2.5 rounded-2xl text-xs font-extrabold tracking-wide uppercase">
            <UserCheck className="w-4 h-4" />
            <span>Face Scanning Active</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-4 py-2.5 rounded-2xl text-xs font-extrabold tracking-wide uppercase">
            <span>Face Registration Pending</span>
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/50 border border-white/10 p-6 rounded-2xl flex items-center space-x-4 shadow-md">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold tracking-wider uppercase">Classes Attended</p>
            <h3 className="text-2xl font-black text-white mt-1">{daysAttended} / {totalSemesterDays}</h3>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-white/10 p-6 rounded-2xl flex items-center space-x-4 shadow-md">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold tracking-wider uppercase">Attendance Rate</p>
            <h3 className="text-2xl font-black text-white mt-1">{attendanceRate}%</h3>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-white/10 p-6 rounded-2xl flex items-center space-x-4 shadow-md">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold tracking-wider uppercase">Portal Status</p>
            <h3 className="text-lg font-extrabold text-emerald-400 mt-1">Authenticated</h3>
          </div>
        </div>
      </div>

      {/* Attendance History */}
      <div className="bg-slate-900/30 border border-white/5 rounded-3xl p-6 backdrop-blur-md space-y-6 shadow-xl">
        <h3 className="font-extrabold text-lg text-white">Your Attendance History</h3>
        
        <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/20 max-h-[460px] overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/60 text-slate-400 font-bold border-b border-white/5">
                <th className="p-4">Date</th>
                <th className="p-4">Time</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="3" className="p-8 text-center text-slate-500 font-semibold">
                    Loading records...
                  </td>
                </tr>
              ) : logs.length > 0 ? (
                logs.map(record => (
                  <tr key={record._id} className="hover:bg-slate-900/20 transition duration-150">
                    <td className="p-4 font-bold text-slate-200">{record.date}</td>
                    <td className="p-4 font-mono font-medium text-slate-400">{record.time}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 uppercase tracking-wide">
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="p-8 text-center text-slate-500 font-semibold">
                    No attendance records found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
