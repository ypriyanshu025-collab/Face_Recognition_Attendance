import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Navbar from './components/Navbar';

export const AuthContext = createContext(null);

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [role, setRole] = useState(localStorage.getItem('role')); // 'admin' or 'student'

  const login = (newToken, newUser, newRole) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    localStorage.setItem('role', newRole);
    setToken(newToken);
    setUser(newUser);
    setRole(newRole);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    setToken(null);
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, role, login, logout, setUser }}>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 flex flex-col">
          {token && <Navbar />}
          <div className="flex-1 flex flex-col justify-start">
            <Routes>
              <Route 
                path="/login" 
                element={!token ? <Login /> : <Navigate to={role === 'admin' ? '/admin' : '/student'} replace />} 
              />
              <Route 
                path="/admin" 
                element={token && role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" replace />} 
              />
              <Route 
                path="/student" 
                element={token && role === 'student' ? <StudentDashboard /> : <Navigate to="/login" replace />} 
              />
              <Route 
                path="*" 
                element={<Navigate to={token ? (role === 'admin' ? '/admin' : '/student') : '/login'} replace />} 
              />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}
