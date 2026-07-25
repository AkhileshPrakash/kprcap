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
  Wrench,
  Store,
  Brain,
  BookPlus,
  Scroll,
  RefreshCw,
  IdCard,
  Ticket,
  FileCheck,
  User,
  Laptop,
  Fence,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

interface SubMenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path?: string;
  onClick?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  subItems?: SubMenuItem[];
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

  // Only show sub-categories when selected by user
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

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
        { id: 'attendance', label: '3.2 Student Attendance ...', icon: Users, path: '/attendance' },
        { id: 'project', label: '4.0 Final Year Project - I', icon: Laptop, path: '/project' },
      ],
    },
    {
      id: 'booking',
      label: 'Booking Service',
      icon: Calendar,
      subItems: [
        { id: 'aoSupport', label: '1. AO Service Support', icon: Wrench },
        { id: 'fusionSpace', label: '7. Fusion Space Booking', icon: Store },
        { id: 'counselling', label: '8. Counselling Booking', icon: Brain },
      ],
    },
    {
      id: 'cfac',
      label: 'CFAC',
      icon: FileText,
      subItems: [
        { id: 'elective', label: 'S1. Elective Offered', icon: BookPlus },
        { id: 'courseReg', label: 'S2. Course Registrations', icon: BookPlus },
      ],
    },
    {
      id: 'coe',
      label: 'COE',
      icon: FileText,
      subItems: [
        { id: 'nominalRoll', label: '1.0 Nominal Roll', icon: Scroll },
        { id: 'nominalCourse', label: '1.1 Nominal Roll Course...', icon: Users },
        { id: 'waiver', label: '1.2 Waiver', icon: RefreshCw },
        { id: 'hallticket', label: '2.1 Hall Ticket View & D...', icon: IdCard },
      ],
    },
    {
      id: 'common',
      label: 'Common Service',
      icon: Grid,
      subItems: [
        { id: 'od', label: 'Students OD', icon: Ticket, path: '/od' },
        { id: 'bonafide', label: 'Bonafide Application', icon: FileCheck, path: '/bonafide' },
      ],
    },
    {
      id: 'iqac',
      label: 'IQAC',
      icon: Sliders,
      subItems: [
        { id: 'feedback', label: 'Quality & Audit Reports', icon: FileText },
      ],
    },
    {
      id: 'library',
      label: 'Library',
      icon: BookOpen,
      subItems: [
        { id: 'opac', label: 'Digital OPAC Catalog', icon: BookOpen },
      ],
    },
    {
      id: 'maingate',
      label: 'Main Gate',
      icon: Fence,
      subItems: [
        { id: 'gatepass', label: 'Gate Pass Entry System', icon: DoorClosed },
      ],
    },
    {
      id: 'ndc',
      label: 'NDC',
      icon: FileText,
      subItems: [
        { id: 'nodues', label: 'No Dues Certificate', icon: FileCheck },
      ],
    },
    {
      id: 'studentService',
      label: 'Student Service',
      icon: GraduationCap,
      subItems: [
        { id: 'profile', label: 'User Profile & Settings', icon: User, path: '/profile' },
        { id: 'admin', label: 'Admin Governance Portal', icon: Shield, path: '/admin' },
      ],
    },
  ];

  if (!isOpen) return null;

  const filteredMenuItems = menuItems.filter((item) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const matchesCategory = item.label.toLowerCase().includes(query);
    const matchesSub = item.subItems?.some((sub) => sub.label.toLowerCase().includes(query));
    return matchesCategory || matchesSub;
  });

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-[300px] max-w-[85vw] bg-[#163f50] text-white h-full flex flex-col shadow-2xl z-10 overflow-hidden font-sans">
        {/* Top Header Control Bar inside Drawer */}
        <div className="p-3 flex items-center justify-between border-b border-[#225368] bg-[#133747]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.location.reload()}
              className="w-9 h-9 rounded bg-[#205166] hover:bg-[#2b657e] flex items-center justify-center transition-colors shadow-sm"
              title="Refresh Page"
            >
              <RotateCcw className="w-4 h-4 text-white" />
            </button>

            <button
              onClick={onToggleDarkMode}
              className="w-9 h-9 rounded bg-[#205166] hover:bg-[#2b657e] flex items-center justify-center transition-colors shadow-sm"
              title="Toggle Theme"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-yellow-300" />
              ) : (
                <Moon className="w-4 h-4 text-white" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button className="w-9 h-9 rounded bg-[#205166] hover:bg-[#2b657e] flex items-center justify-center transition-colors">
                <Bell className="w-4 h-4 text-white" />
              </button>
              <span className="absolute -top-1 -right-1 bg-[#38a169] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full border border-[#163f50]">
                0
              </span>
            </div>

            <button
              onClick={() => {
                navigate('/home');
                onClose();
              }}
              className="w-9 h-9 rounded bg-[#205166] hover:bg-[#2b657e] flex items-center justify-center transition-colors"
              title="Go to Home"
            >
              <Home className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-3 bg-[#163f50] border-b border-[#225368]">
          <div className="relative">
            <input
              type="text"
              placeholder="Search Menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#102d39] text-white placeholder-gray-400 text-xs px-3 py-2 pr-8 rounded border border-[#23586f] focus:outline-none focus:border-cyan-400"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5" />
          </div>
        </div>

        {/* Navigation Menu List */}
        <nav className="flex-1 px-2 py-2 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-[#23586f]">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const hasSub = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedSections[item.id] || !!searchQuery;

            return (
              <div key={item.id} className="py-0.5">
                {/* Category Header */}
                <button
                  onClick={() => toggleSection(item.id)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded text-xs font-bold tracking-wide text-white hover:bg-[#1d4f64] transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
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
                  <div className="pl-5 pt-1 space-y-0.5 border-l border-[#225368] ml-4 my-1">
                    {item.subItems?.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSubActive = sub.path ? location.pathname === sub.path : false;

                      return (
                        <button
                          key={sub.id}
                          onClick={() => {
                            const targetPath = sub.path || `/module?title=${encodeURIComponent(sub.label)}`;
                            navigate(targetPath);
                            onClose();
                          }}
                          className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded text-xs font-medium transition-all ${
                            isSubActive
                              ? 'bg-[#27647d] text-white font-bold shadow-xs'
                              : 'hover:bg-[#1d4f64] text-gray-200'
                          }`}
                        >
                          <SubIcon className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
                          <span className="truncate tracking-tight">{sub.label}</span>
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
