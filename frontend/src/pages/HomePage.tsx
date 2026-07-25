import React from 'react';
import { Settings, ChevronRight } from 'lucide-react';
import { User } from '../types';

interface HomePageProps {
  currentUser: User;
}

export const HomePage: React.FC<HomePageProps> = ({ currentUser }) => {
  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      {/* College Banner Card */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm text-gray-900 dark:text-gray-100">
        <div className="flex flex-row justify-between items-start border-b border-gray-200 dark:border-gray-700 pb-3 gap-2">
          {/* Logo & College Name */}
          <div className="flex items-center space-x-2">
            <svg
              className="w-10 h-10 text-emerald-600 flex-shrink-0"
              viewBox="0 0 100 100"
              fill="currentColor"
            >
              {/* KPR Emblem SVG style */}
              <path d="M50 10 C 20 20, 10 50, 40 80 C 60 50, 70 30, 50 10 Z" fill="#1e3a8a" />
              <path d="M50 10 C 80 20, 90 50, 60 80 C 40 50, 30 30, 50 10 Z" fill="#059669" />
              <circle cx="50" cy="50" r="10" fill="#2563eb" />
            </svg>
            <div>
              <h2 className="text-sm font-extrabold text-[#1a365d] dark:text-blue-300 leading-tight">
                KPR Institute of
              </h2>
              <h2 className="text-sm font-extrabold text-[#1a365d] dark:text-blue-300 leading-tight">
                Engineering and
              </h2>
              <h2 className="text-sm font-extrabold text-[#1a365d] dark:text-blue-300 leading-tight">
                Technology
              </h2>
              <p className="text-[10px] text-[#2b6cb0] dark:text-cyan-400 font-semibold mt-0.5">
                (Autonomous, NAAC "A")
              </p>
              <p className="text-[9px] text-gray-500 dark:text-gray-400 italic">
                Learn Beyond
              </p>
            </div>
          </div>

          {/* Contact Details Right Side */}
          <div className="text-[10px] text-right text-gray-700 dark:text-gray-300 leading-snug border-l border-gray-200 dark:border-gray-700 pl-2">
            <p className="font-medium">Avinashi Road, Arasur, Coimbatore.</p>
            <p><span className="font-bold">Pincode:</span> 641 407</p>
            <p><span className="font-bold">Phone:</span> 0422-2635600</p>
            <p><span className="font-bold">Web:</span> kpriet.ac.in</p>
            <p><span className="font-bold">Social:</span> kpriet.ac.in/online</p>
          </div>
        </div>

        {/* Section Heading */}
        <div className="py-4 text-center">
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 tracking-wide">
            Campus Automation Platform
          </h3>
        </div>

        {/* Student Profile Card */}
        <div className="flex flex-col items-center pb-2">
          {/* Avatar Circle */}
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-300 dark:border-gray-600 shadow-md mb-2 bg-[#1e1e1e] flex items-center justify-center relative">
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
            <span className="absolute text-xs font-bold text-cyan-400 uppercase tracking-widest">
              {currentUser.name ? currentUser.name.split(' ')[0] : currentUser.registerNumber}
            </span>
          </div>

          <h4 className="text-sm font-bold text-gray-900 dark:text-white tracking-wider">
            {currentUser.registerNumber}
          </h4>
          <h5 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">
            {currentUser.name}
          </h5>

          <button
            onClick={() => alert(`Logged in as ${currentUser.name} (${currentUser.registerNumber})`)}
            className="bg-[#173e4d] hover:bg-[#1d4d5e] text-white px-6 py-2 rounded-md font-bold text-xs flex items-center gap-2 shadow transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Account</span>
          </button>
        </div>
      </div>

      {/* I-BOX Complaint Management System Card */}
      <div className="bg-[#173e4d] text-white rounded-2xl p-5 shadow-lg flex flex-col items-center text-center space-y-3">
        <h3 className="text-sm font-bold tracking-wider text-gray-200 uppercase">
          I-BOX
        </h3>

        <h4 className="text-base font-extrabold tracking-wide">
          Online Complaint Management System
        </h4>

        <div className="text-xs font-semibold text-gray-200 space-y-1">
          <p>If you are facing any kind of sexual harassment</p>
          <p className="font-bold text-white">(Common for all students and staffs)</p>
        </div>

        <p className="text-[11px] text-gray-300 leading-relaxed px-2">
          Our Online Complaint Management System ensures a safe and supportive platform for addressing any instances of sexual harassment. Your privacy is our priority, and all your details will remain strictly confidential.
        </p>

        <button
          onClick={() => alert('Redirecting to Complaint Management System...')}
          className="mt-2 bg-[#38a169] hover:bg-[#2f855a] text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center gap-1.5 shadow-md transition-colors"
        >
          <span>Goto the main page</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
