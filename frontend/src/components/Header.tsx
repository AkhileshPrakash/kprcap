import React from 'react';
import { Menu, X, Bell, Settings, LogOut, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  title: string;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  currentUser: {
    registerNumber: string;
    name: string;
    photoUrl: string;
    role: string;
  };
  onSwitchUser: (regNo: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  isSidebarOpen,
  onToggleSidebar,
  currentUser,
  onSwitchUser,
}) => {
  const [showProfileMenu, setShowProfileMenu] = React.useState(false);

  return (
    <header className="bg-[#153243] text-white px-3 py-2 flex items-center justify-between shadow-md sticky top-0 z-40 h-14">
      {/* Left Section */}
      <div className="flex items-center space-x-3 overflow-hidden">
        <button
          onClick={onToggleSidebar}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-semibold transition-colors duration-150 ${
            isSidebarOpen
              ? 'bg-[#c53030] hover:bg-[#9b2c2c] text-white'
              : 'bg-[#38a169] hover:bg-[#2f855a] text-white'
          }`}
        >
          {isSidebarOpen ? (
            <>
              <X className="w-4 h-4" />
              <span>Close</span>
            </>
          ) : (
            <>
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </>
          )}
        </button>

        <h1 className="text-base font-semibold truncate text-white tracking-wide">
          {title}
        </h1>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-2">
        {/* Notification Bell */}
        <div className="bg-[#2b3e4a] hover:bg-[#344b5a] px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer transition-colors">
          <Bell className="w-4 h-4 text-white" />
          <span className="bg-[#38a169] text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
            0
          </span>
        </div>

        {/* User Reg & Avatar */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#2b3e4a] hover:bg-[#344b5a] px-2 py-1 rounded flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Settings className="w-4 h-4 text-gray-300" />
            <span className="text-sm font-semibold text-white tracking-wider">
              {currentUser.registerNumber}
            </span>
            <div className="w-7 h-7 rounded-full overflow-hidden border border-gray-300 flex-shrink-0 bg-[#2b3e4a] flex items-center justify-center relative">
              {currentUser.photoUrl ? (
                <img
                  src={currentUser.photoUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover relative z-10"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              ) : null}
              <span className="absolute text-[9px] font-bold text-white uppercase">
                {currentUser.name ? currentUser.name.slice(0, 2) : 'ST'}
              </span>
            </div>
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#262626] border border-gray-700 rounded-md shadow-xl py-2 z-50 text-gray-200">
              <div className="px-4 py-2 border-b border-gray-700">
                <p className="text-sm font-bold text-white">{currentUser.name}</p>
                <p className="text-xs text-gray-400">{currentUser.registerNumber} • ECE</p>
                <span className="mt-1 inline-block text-[10px] bg-orange-600/30 text-orange-400 font-semibold px-2 py-0.5 rounded">
                  Role: {currentUser.role}
                </span>
              </div>

              <div className="py-1">
                <div className="px-3 py-1 text-xs text-gray-400 font-semibold uppercase tracking-wider">
                  Switch Active User
                </div>
                <button
                  onClick={() => {
                    onSwitchUser('23EC009');
                    setShowProfileMenu(false);
                  }}
                  className={`w-full text-left px-4 py-1.5 text-xs hover:bg-[#333333] flex items-center justify-between ${
                    currentUser.registerNumber === '23EC009' ? 'text-green-400 font-bold' : ''
                  }`}
                >
                  <span>23EC009 (AKHILESH P P)</span>
                  {currentUser.registerNumber === '23EC009' && '✓'}
                </button>
                <button
                  onClick={() => {
                    onSwitchUser('23EC046');
                    setShowProfileMenu(false);
                  }}
                  className={`w-full text-left px-4 py-1.5 text-xs hover:bg-[#333333] flex items-center justify-between ${
                    currentUser.registerNumber === '23EC046' ? 'text-green-400 font-bold' : ''
                  }`}
                >
                  <span>23EC046 (JAWAHAR K R)</span>
                  {currentUser.registerNumber === '23EC046' && '✓'}
                </button>
              </div>

              <div className="border-t border-gray-700 pt-1 mt-1">
                <a
                  href="#profile"
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-[#333333]"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>Profile Settings</span>
                </a>
                <button
                  onClick={() => alert('Logged out successfully')}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-[#333333]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
