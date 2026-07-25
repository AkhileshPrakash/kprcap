import React, { useState } from 'react';
import { User as UserIcon, Mail, Building, Hash, Camera, Check, RefreshCw } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';

interface ProfilePageProps {
  currentUser: User;
  onUpdateUser?: (updatedUser: User) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser, onUpdateUser }) => {
  const [photoUrl, setPhotoUrl] = useState(currentUser.photoUrl || '');
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      await api.updateProfilePhoto(photoUrl);
      const updatedUser = { ...currentUser, photoUrl };
      if (onUpdateUser) {
        onUpdateUser(updatedUser);
      }
      setMsg('Profile picture updated successfully!');
      setIsEditingPhoto(false);
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile picture');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4 text-gray-900 dark:text-gray-100 pb-12">
      {msg && (
        <div className="bg-emerald-900/60 border border-emerald-500/50 rounded-lg p-2.5 text-xs text-emerald-300 text-center font-semibold">
          {msg}
        </div>
      )}

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-5 shadow-md text-center flex flex-col items-center space-y-3">
        <div className="relative group">
          <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-emerald-500 shadow-md bg-[#1e1e1e] flex items-center justify-center relative">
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
            <span className="absolute text-sm font-bold text-emerald-400 uppercase tracking-widest">
              {currentUser.name ? currentUser.name.split(' ')[0] : currentUser.registerNumber}
            </span>
          </div>
          <button
            onClick={() => setIsEditingPhoto(!isEditingPhoto)}
            className="absolute bottom-0 right-0 bg-cyan-600 hover:bg-cyan-500 text-white p-2 rounded-full shadow-lg transition-colors border border-gray-900"
            title="Change Profile Photo"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2 className="text-lg font-extrabold tracking-wider">{currentUser.registerNumber}</h2>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">{currentUser.name}</h3>
          <span className="inline-block mt-2 bg-orange-600/30 text-orange-400 font-bold text-xs px-3 py-0.5 rounded-full border border-orange-500/30">
            {currentUser.role}
          </span>
        </div>

        {/* Change Photo Modal/Form */}
        {isEditingPhoto && (
          <form onSubmit={handleSavePhoto} className="w-full pt-3 border-t border-gray-700 space-y-2 text-left">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Upload Image File
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      const img = new Image();
                      img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const maxWidth = 300;
                        const maxHeight = 300;
                        let width = img.width;
                        let height = img.height;

                        if (width > height) {
                          if (width > maxWidth) {
                            height = Math.round((height * maxWidth) / width);
                            width = maxWidth;
                          }
                        } else {
                          if (height > maxHeight) {
                            width = Math.round((width * maxHeight) / height);
                            height = maxHeight;
                          }
                        }

                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        if (ctx) {
                          ctx.drawImage(img, 0, 0, width, height);
                          setPhotoUrl(canvas.toDataURL('image/jpeg', 0.85));
                        } else {
                          setPhotoUrl(event.target?.result as string);
                        }
                      };
                      img.src = event.target?.result as string;
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full bg-[#1e1e1e] border border-gray-700 text-gray-400 text-xs rounded p-1.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Or Enter Image URL
              </label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-[#1e1e1e] border border-gray-700 text-white text-xs rounded p-2 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsEditingPhoto(false)}
                className="px-3 py-1.5 bg-[#333333] text-gray-300 text-xs font-semibold rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded flex items-center gap-1"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Save Photo</span>
              </button>
            </div>
          </form>
        )}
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
