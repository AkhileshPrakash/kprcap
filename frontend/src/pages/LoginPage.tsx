import React, { useState } from 'react';
import { Lock, User as UserIcon, ShieldAlert, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { User } from '../types';

interface LoginPageProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [registerNumber, setRegisterNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.login(registerNumber, password);
      if (res.token && res.user) {
        const userObj: User = {
          id: res.user.id,
          registerNumber: res.user.registerNumber,
          name: res.user.name,
          email: res.user.email,
          role: res.user.role,
          department: res.user.department,
          gender: res.user.gender,
          photoUrl: res.user.photoUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
        };
        onLoginSuccess(userObj, res.token);
      } else {
        setError('Invalid response from server.');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid Register Number or Password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#1e1e1e] border border-gray-800 rounded-xl p-6 shadow-2xl space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 mb-1">
            <span className="text-2xl font-bold">ᛞ</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-wide">
            Campus Automation Platform
          </h1>
          <p className="text-xs text-gray-400">
            KPR Institute of Engineering and Technology
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-950/60 border border-red-800/80 rounded-lg p-3 flex items-center gap-2 text-xs text-red-300">
            <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Register Number / Email
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                placeholder="e.g. ADM001 or 23EC046"
                className="w-full bg-[#282828] border border-gray-700 text-white placeholder-gray-500 text-xs rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-cyan-400"
              />
              <UserIcon className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#282828] border border-gray-700 text-white placeholder-gray-500 text-xs rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-cyan-400"
              />
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Platform</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
