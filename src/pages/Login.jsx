import React, { useState, useContext } from 'react';
import { AuthContext } from '../App';
import { Shield, GraduationCap, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useContext(AuthContext);
  const [role, setRole] = useState('student'); // 'student' or 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = role === 'admin' ? '/api/auth/login/admin' : '/api/auth/login/student';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      login(data.token, data.user, role);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-[80vh]">
      <div className="relative w-full max-w-md">
        {/* Glow Effects */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl -z-10"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl -z-10"></div>

        {/* Form Card */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl transition-all duration-300">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent mb-2">
              Welcome Back
            </h2>
            <p className="text-sm text-slate-400 font-medium">
              Sign in to manage or verify your attendance
            </p>
          </div>

          {/* Role Selection Tabs */}
          <div className="flex bg-slate-950/80 p-1.5 rounded-2xl mb-8 border border-white/5">
            <button
              onClick={() => { setRole('student'); setError(''); }}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-xs font-bold tracking-wide transition-all duration-300 ${
                role === 'student'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>STUDENT</span>
            </button>
            <button
              onClick={() => { setRole('admin'); setError(''); }}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-xs font-bold tracking-wide transition-all duration-300 ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>ADMINISTRATOR</span>
            </button>
          </div>

          {error && (
            <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-2xl mb-6 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-950/50 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-sm placeholder-slate-600 text-slate-200 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/50 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-sm placeholder-slate-600 text-slate-200 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-300"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all duration-300 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:pointer-events-none hover:scale-[1.01] active:scale-95"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {role === 'admin' && (
            <div className="mt-8 text-center text-xs text-slate-500 border-t border-white/5 pt-6 font-semibold">
              Default Seed Account: <span className="text-slate-400">admin@attendance.com</span> / <span className="text-slate-400">admin123</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
