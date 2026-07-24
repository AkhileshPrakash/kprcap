import React, { useEffect, useState } from 'react';
import { Layers, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(15);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsFadingOut(true);
          setTimeout(() => {
            onComplete();
          }, 400); // 400ms fade transition
          return 100;
        }
        return prev + Math.floor(Math.random() * 25) + 15;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#121417] text-white flex flex-col items-center justify-center p-4 transition-opacity duration-400 font-sans ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Central Module Card */}
      <div className="w-full max-w-sm bg-[#1e2328] border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-5 text-center relative overflow-hidden">
        {/* Top Circle Logo */}
        <div className="w-20 h-20 rounded-full bg-[#133745] border-2 border-cyan-500/40 flex items-center justify-center mx-auto text-cyan-400 shadow-lg relative">
          <Layers className="w-10 h-10" />
        </div>

        {/* Title Group */}
        <div className="space-y-1">
          <span className="text-[11px] font-bold tracking-widest text-cyan-400 uppercase">
            KPRCAP 2.0 PORTAL SERVICE
          </span>
          <h1 className="text-xl font-extrabold text-white tracking-wide">
            Campus Automation Platform
          </h1>
        </div>

        {/* Subtitle Message */}
        <p className="text-xs text-gray-400 leading-relaxed px-2">
          This system module is active and synchronized. Initializing platform session...
        </p>

        {/* System Status Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-bold shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>System Status: Online</span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 pt-2">
          <div className="w-full bg-[#12161a] h-2 rounded-full overflow-hidden border border-gray-800">
            <div
              className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full transition-all duration-200 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-gray-400 font-semibold px-1">
            <span className="flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />
              Loading system services...
            </span>
            <span>{progress}%</span>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="mt-8 flex items-center gap-1.5 text-xs text-gray-500 font-medium">
        <ShieldCheck className="w-4 h-4 text-cyan-500" />
        <span>KPR Institute Autonomous Campus Platform</span>
      </div>
    </div>
  );
};
