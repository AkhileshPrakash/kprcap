import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { AttendancePage } from './pages/AttendancePage';
import { ODPage } from './pages/ODPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectPage } from './pages/ProjectPage';
import { BonafidePage } from './pages/BonafidePage';
import { LoginPage } from './pages/LoginPage';
import { api } from './services/api';
import { User } from './types';
import { ShieldAlert } from 'lucide-react';

import { GenericModulePage } from './pages/GenericModulePage';

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  // Auth State
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('kprcap_token'));
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('kprcap_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Re-fetch profile on mount or token change to ensure latest photoUrl & info
  useEffect(() => {
    if (token) {
      api.getProfile()
        .then((profile: any) => {
          if (profile && profile.id) {
            const userObj: User = {
              id: profile.id,
              registerNumber: profile.registerNumber,
              name: profile.name,
              email: profile.email,
              role: profile.role,
              department: profile.department,
              gender: profile.gender,
              photoUrl: profile.photoUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
            };
            setCurrentUser(userObj);
            localStorage.setItem('kprcap_user', JSON.stringify(userObj));
          }
        })
        .catch((err: any) => console.error('Failed to sync profile:', err));
    }
  }, [token]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('kprcap_user', JSON.stringify(updatedUser));
  };

  const handleLoginSuccess = (user: User, authToken: string) => {
    setCurrentUser(user);
    setToken(authToken);
    localStorage.setItem('kprcap_token', authToken);
    localStorage.setItem('kprcap_user', JSON.stringify(user));

    if (user.role === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/home');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('kprcap_token');
    localStorage.removeItem('kprcap_user');
    navigate('/login');
  };

  if (!token || !currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // Header Title
  const getHeaderTitle = () => {
    if (location.pathname === '/module') {
      const params = new URLSearchParams(location.search);
      return params.get('title') || 'Module View';
    }
    switch (location.pathname) {
      case '/home':
        return 'Home';
      case '/attendance':
        return 'Student Attend...';
      case '/od':
        return 'Students OD';
      case '/admin':
        return 'Admin Panel';
      case '/profile':
        return 'User Profile';
      case '/project':
        return 'Final Year Project';
      case '/bonafide':
        return 'Bonafide Application';
      default:
        return 'Home';
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] dark:bg-[#18181b] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      {/* Top Header */}
      <Header
        title={getHeaderTitle()}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        currentUser={currentUser}
        onSwitchUser={() => handleLogout()}
      />

      {/* Side Drawer */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
      />

      {/* Main Content Area */}
      <main className="container mx-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={<Navigate to={currentUser.role === 'ADMIN' ? '/admin' : '/home'} replace />} />
          <Route path="/home" element={<HomePage currentUser={currentUser} />} />
          <Route path="/attendance" element={<AttendancePage currentUser={currentUser} />} />
          <Route path="/od" element={<ODPage currentUser={currentUser} />} />
          
          {/* Protected Admin Route - Admin Privileges Required */}
          <Route
            path="/admin"
            element={
              currentUser.role === 'ADMIN' ? (
                <AdminPage />
              ) : (
                <div className="max-w-md mx-auto p-6 mt-12 text-center bg-[#262626] border border-red-800 rounded-xl space-y-4 shadow-xl">
                  <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
                  <h2 className="text-lg font-bold text-white">Access Denied</h2>
                  <p className="text-xs text-gray-300">
                    You must be logged in as an <strong>Admin (HOD / Faculty)</strong> with correct credentials to access Admin Privileges.
                  </p>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-md transition-colors"
                  >
                    Log In as Admin
                  </button>
                </div>
              )
            }
          />
          
          <Route path="/profile" element={<ProfilePage currentUser={currentUser} onUpdateUser={handleUpdateUser} />} />
          <Route path="/project" element={<ProjectPage />} />
          <Route path="/bonafide" element={<BonafidePage />} />
          <Route path="/module" element={<GenericModulePage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
