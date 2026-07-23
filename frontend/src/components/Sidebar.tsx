import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  RotateCcw,
  Sun,
  Moon,
  Bell,
  Home,
  Search,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Users,
  Calendar,
  FileText,
  Shield,
  Grid,
  Sliders,
  BookOpen,
  DoorClosed,
  FileCode,
  UserCheck,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path?: string;
  subItems?: { id: string; label: string; icon: React.ElementType; path: string }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  // Expanded accordion sections state
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    academics: true,
    studentService: true,
  });

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const menuItems: MenuItem[] = [
    {
      id: 'academics',
      label: 'Academics',
      icon: GraduationCap,
      subItems: [
        { id: 'attendance', label: '3.2 Student Attendance View', icon: Users, path: '/attendance' },
        { id: 'project', label: '4.0 Final Year Project - I', icon: FileCode, path: '/project' },
      ],
    },
    { id: 'booking', label: 'Booking Service', icon: Calendar },
    { id: 'cfac', label: 'CFAC', icon: FileText },
    { id: 'coe', label: 'COE', icon: Shield },
    { id: 'common', label: 'Common Service', icon: Grid },
    { id: 'iqac', label: 'IQAC', icon: Sliders },
    { id: 'library', label: 'Library', icon: BookOpen },
    { id: 'maingate', label: 'Main Gate', icon: DoorClosed },
    { id: 'ndc', label: 'NDC', icon: FileText },
    {
      id: 'studentService',
      label: 'Student Service',
      icon: GraduationCap,
      subItems: [
        { id: 'bonafide', label: 'Bonafide Application', icon: FileText, path: '/bonafide' },
        { id: 'od', label: 'On-Duty (OD)', icon: FileText, path: '/od' },
      ],
    },
    {
      id: 'userService',
      label: 'User Service',
      icon: UserCheck,
      subItems: [
        { id: 'profile', label: 'Profile / Account', icon: UserCheck, path: '/profile' },
        { id: 'admin', label: 'Admin Management', icon: Sliders, path: '/admin' },
      ],
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-[280px] max-w-[85vw] bg-[#173e4d] text-white h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
        {/* Top Control Bar */}
        <div className="p-3 flex items-center justify-between border-b border-[#235365]">
          <button
            onClick={() => window.location.reload()}
            className="w-10 h-10 rounded-full bg-[#245263] hover:bg-[#2e6276] flex items-center justify-center transition-colors"
            title="Refresh Page"
          >
            <RotateCcw className="w-4 h-4 text-white" />
          </button>

          <button
            onClick={onToggleDarkMode}
            className="w-10 h-10 rounded-full bg-[#245263] hover:bg-[#2e6276] flex items-center justify-center transition-colors"
            title="Toggle Theme"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-yellow-300" />
            ) : (
              <Moon className="w-4 h-4 text-white" />
            )}
          </button>

          <div className="relative">
            <button className="w-10 h-10 rounded-full bg-[#245263] hover:bg-[#2e6276] flex items-center justify-center transition-colors">
              <Bell className="w-4 h-4 text-white" />
            </button>
            <span className="absolute -top-1 -right-1 bg-[#38a169] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full border border-[#173e4d]">
              0
            </span>
          </div>

          <button
            onClick={() => {
              navigate('/home');
              onClose();
            }}
            className="w-10 h-10 rounded-full bg-[#245263] hover:bg-[#2e6276] flex items-center justify-center transition-colors"
            title="Go to Home"
          >
            <Home className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#13323e] text-white placeholder-gray-400 text-sm px-3 py-2 pr-9 rounded border border-[#26576b] focus:outline-none focus:border-cyan-400"
            />
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
          </div>
        </div>

        {/* Navigation Menu List */}
        <nav className="flex-1 px-2 py-1 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const hasSub = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedSections[item.id];

            return (
              <div key={item.id} className="py-0.5">
                <button
                  onClick={() => {
                    if (hasSub) {
                      toggleSection(item.id);
                    } else if (item.path) {
                      navigate(item.path);
                      onClose();
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-[#255b70] text-white font-semibold'
                      : 'hover:bg-[#1d4d5e] text-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4 text-gray-200" />
                    <span>{item.label}</span>
                  </div>
                  {hasSub && (
                    isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-300" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-300" />
                    )
                  )}
                </button>

                {/* Sub items */}
                {hasSub && isExpanded && (
                  <div className="pl-6 pt-1 space-y-1">
                    {item.subItems?.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSubActive = location.pathname === sub.path;

                      return (
                        <button
                          key={sub.id}
                          onClick={() => {
                            navigate(sub.path);
                            onClose();
                          }}
                          className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded text-xs transition-colors ${
                            isSubActive
                              ? 'bg-[#2b6a82] text-white font-bold'
                              : 'hover:bg-[#1f5366] text-gray-300'
                          }`}
                        >
                          <SubIcon className="w-3.5 h-3.5 text-gray-300" />
                          <span className="truncate">{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
