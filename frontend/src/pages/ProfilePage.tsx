import React from 'react';
import { User as UserIcon, Shield, Mail, Building, Hash } from 'lucide-react';
import { User } from '../types';

interface ProfilePageProps {
  currentUser: User;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser }) => {
  return (
    <div className="max-w-md mx-auto p-4 space-y-4 text-gray-900 dark:text-gray-100 pb-12">
      {/* Profile Header Card */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-5 shadow-md text-center flex flex-col items-center space-y-3">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-emerald-500 shadow-md">
          <img
            src={currentUser.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
            alt={currentUser.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <h2 className="text-lg font-extrabold tracking-wider">{currentUser.registerNumber}</h2>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">{currentUser.name}</h3>
          <span className="inline-block mt-2 bg-orange-600/30 text-orange-400 font-bold text-xs px-3 py-0.5 rounded-full border border-orange-500/30">
            {currentUser.role}
          </span>
        </div>
      </div>

      {/* Details List */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-4 shadow-md space-y-3 text-xs">
        <h3 className="font-bold text-gray-400 uppercase tracking-wider pb-2 border-b border-gray-700">
          Account Information
        </h3>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-gray-400">
            <Hash className="w-4 h-4 text-cyan-400" />
            <span>Register Number</span>
          </div>
          <span className="font-bold">{currentUser.registerNumber}</span>
        </div>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-gray-400">
            <Mail className="w-4 h-4 text-cyan-400" />
            <span>Email</span>
          </div>
          <span className="font-bold">{currentUser.email || `${currentUser.registerNumber.toLowerCase()}@kpriet.ac.in`}</span>
        </div>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-gray-400">
            <Building className="w-4 h-4 text-cyan-400" />
            <span>Department</span>
          </div>
          <span className="font-bold">{currentUser.department || 'ECE'}</span>
        </div>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2 text-gray-400">
            <UserIcon className="w-4 h-4 text-cyan-400" />
            <span>Gender</span>
          </div>
          <span className="font-bold">{currentUser.gender}</span>
        </div>
      </div>
    </div>
  );
};
