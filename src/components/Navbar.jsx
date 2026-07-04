import React, { useContext } from 'react';
import { AuthContext } from '../App';
import { LogOut, User, ShieldAlert } from 'lucide-react';

export default function Navbar() {
  const { user, role, logout } = useContext(AuthContext);

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/60 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between shadow-lg">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-xl shadow-md shadow-indigo-500/20 font-bold">
          👁️
        </div>
        <div>
          <h1 className="font-extrabold tracking-tight text-lg bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
            FacePass
          </h1>
          <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
            Attendance Portal
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-100">{user?.name}</p>
            <p className="text-[11px] text-indigo-300 font-medium tracking-wide">
              {role === 'admin' ? 'System Administrator' : `${user?.roll || 'Student'} • ${user?.department || 'CS'}`}
            </p>
          </div>
          
          <div className="w-10 h-10 rounded-full border border-indigo-500/30 bg-slate-800 flex items-center justify-center text-indigo-300 overflow-hidden shadow-inner">
            {user?.faceImagePath ? (
              <img 
                src={`/${user.faceImagePath}`} 
                alt="Avatar" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80';
                }}
              />
            ) : (
              role === 'admin' ? <ShieldAlert className="w-5 h-5 text-indigo-400" /> : <User className="w-5 h-5 text-indigo-400" />
            )}
          </div>
        </div>

        <button 
          onClick={logout}
          className="flex items-center space-x-2 bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 text-red-300 px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 hover:scale-[1.02] shadow-sm active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:inline">Sign Out</span>
        </button>
      </div>
    </nav>
  );
}
