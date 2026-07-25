import React, { useState, useEffect } from 'react';
import { RotateCcw, Eye, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { DonutChartGauge } from '../components/DonutChartGauge';
import { AttendanceRecord, Subject, User } from '../types';
import { api } from '../services/api';

interface AttendancePageProps {
  currentUser: User;
}

const getTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateDisplay = (dateStr: string) => {
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    return d.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

const changeDateByDays = (currentDateStr: string, days: number) => {
  try {
    const parts = currentDateStr.split('-');
    if (parts.length !== 3) return currentDateStr;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const d = new Date(year, month, day + days);
    const resYear = d.getFullYear();
    const resMonth = String(d.getMonth() + 1).padStart(2, '0');
    const resDay = String(d.getDate()).padStart(2, '0');

    return `${resYear}-${resMonth}-${resDay}`;
  } catch {
    return currentDateStr;
  }
};

export const AttendancePage: React.FC<AttendancePageProps> = ({ currentUser }) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [attendance, setAttendance] = useState<AttendanceRecord | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({
    U21CYX06: true,
    U21EC701: true,
    U21EC702: true,
    U21EC704: true,
  });

  const todayISO = getTodayISO();
  const isAtTodayOrFuture = selectedDate >= todayISO;

  const displayDateFormatted = formatDateDisplay(selectedDate);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await api.getAttendance(currentUser.registerNumber, selectedDate);
      setAttendance(res.attendance);
      setSubjects(res.subjects);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate, currentUser.registerNumber]);

  const toggleSubjectExpand = (code: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  return (
    <div className="max-w-md mx-auto p-3 space-y-4 pb-10 text-gray-900 dark:text-gray-100">
      {/* Subheader */}
      <div className="flex items-center justify-between py-1">
        <h2 className="text-base font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Student Attendance</span>
        </h2>
        <button
          onClick={fetchAttendance}
          className="w-9 h-9 rounded-full bg-gray-200 dark:bg-[#2b3e4a] hover:bg-gray-300 dark:hover:bg-[#344b5a] flex items-center justify-center transition-colors"
          title="Refresh Data"
        >
          <RotateCcw className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
        </button>
      </div>

      {/* Overall Summary Card */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-4 shadow-sm">
        {/* Card Header */}
        <div className="text-xs font-bold text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700 pb-2 mb-3">
          Overall - ACY 2026-27 - Odd Sem
        </div>

        {/* Student Bio */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-500 flex-shrink-0 shadow bg-[#1e1e1e] flex items-center justify-center relative">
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
            <span className="absolute text-[10px] font-bold text-emerald-400 uppercase">
              {currentUser.name ? currentUser.name.split(' ')[0] : currentUser.registerNumber}
            </span>
          </div>
          <div>
            <h3 className="text-base font-extrabold tracking-wider text-gray-900 dark:text-white">
              {currentUser.registerNumber}
            </h3>
            <h4 className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
              {currentUser.name}
            </h4>
          </div>
        </div>

        {/* Color Codes Legend Box */}
        <div className="my-4 text-center">
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
            Color Codes
          </p>
          <div className="inline-flex items-center justify-center gap-1 bg-gray-100 dark:bg-[#1e1e1e] p-1 rounded-md border border-gray-200 dark:border-gray-800">
            <span className="bg-[#c53030] text-white text-[11px] font-bold px-2 py-0.5 rounded">
              &lt; 65%
            </span>
            <span className="bg-[#dd6b20] text-white text-[11px] font-bold px-2 py-0.5 rounded">
              &ge; 65% &lt; 75%
            </span>
            <span className="bg-[#38a169] text-white text-[11px] font-bold px-2 py-0.5 rounded">
              &ge; 75%
            </span>
          </div>
        </div>

        {/* Donut Gauges Grid */}
        <div className="flex flex-col items-center pt-2">
          {/* Main Large Gauge */}
          <DonutChartGauge
            percentage={attendance?.overallPercent ?? 100}
            label="Overall"
            size="large"
          />

          {/* 4 Smaller Gauges Grid */}
          <div className="grid grid-cols-2 gap-4 w-full mt-4 border-t border-gray-200 dark:border-gray-700/60 pt-4">
            <DonutChartGauge
              percentage={attendance?.presentPercent ?? 2.04}
              label="Present"
              size="small"
              color="#38a169"
            />
            <DonutChartGauge
              percentage={attendance?.absentPercent ?? 0}
              label="Absent"
              size="small"
              color="#c53030"
            />
            <DonutChartGauge
              percentage={attendance?.odInternalPct ?? 0}
              label="OD (internal)"
              size="small"
              color="#3182ce"
            />
            <DonutChartGauge
              percentage={attendance?.odExternalPct ?? 97.96}
              label="OD (external)"
              size="small"
              color="#dd6b20"
            />
          </div>
        </div>
      </div>

      {/* Subject-Wise Attendance Progress Cards */}
      <div className="space-y-3">
        {subjects.map((sub) => {
          const isExpanded = expandedSubjects[sub.code] ?? true;

          return (
            <div
              key={sub.code}
              className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-3 shadow-sm"
            >
              {/* Subject Code & Toggle */}
              <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-700/60">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 tracking-wide">
                  {sub.code}
                </h3>
                <button
                  onClick={() => toggleSubjectExpand(sub.code)}
                  className="w-7 h-7 rounded-full bg-gray-100 dark:bg-[#333333] hover:bg-gray-200 dark:hover:bg-[#404040] flex items-center justify-center text-gray-400"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bars Stack */}
              {isExpanded && (
                <div className="mt-2.5 space-y-2">
                  {/* Overall */}
                  <div className="flex items-center justify-between bg-[#38a169] text-white text-xs font-semibold px-3 py-1.5 rounded">
                    <span>Overall</span>
                    <span>{sub.totalHours} Hours (100%)</span>
                  </div>
                  {/* Present */}
                  <div className="flex items-center justify-between bg-[#38a169] text-white text-xs font-semibold px-3 py-1.5 rounded">
                    <span>Present</span>
                    <span>{sub.presentHours} Hours ({sub.totalHours ? Math.round((sub.presentHours / sub.totalHours) * 100) : 0}%)</span>
                  </div>
                  {/* Absent */}
                  <div className="flex items-center justify-between bg-[#c53030] text-white text-xs font-semibold px-3 py-1.5 rounded">
                    <span>Absent</span>
                    <span>{sub.absentHours} Hours ({sub.totalHours ? Math.round((sub.absentHours / sub.totalHours) * 100) : 0}%)</span>
                  </div>
                  {/* OD Internal */}
                  <div className="flex items-center justify-between bg-[#3182ce] text-white text-xs font-semibold px-3 py-1.5 rounded">
                    <span>OD (internal)</span>
                    <span>{sub.odInternalHours} Hours ({sub.totalHours ? Math.round((sub.odInternalHours / sub.totalHours) * 100) : 0}%)</span>
                  </div>
                  {/* OD External */}
                  <div className="flex items-center justify-between bg-[#dd6b20] text-white text-xs font-semibold px-3 py-1.5 rounded">
                    <span>OD (external)</span>
                    <span>{sub.odExternalHours} Hours ({sub.totalHours ? Math.round((sub.odExternalHours / sub.totalHours) * 100) : 0}%)</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Day View Section */}
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-3 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
          Day View
        </h3>

        {/* Date Controls Row */}
        <div className="flex items-center gap-2">
          {/* Interactive Date Picker Input */}
          <div className="relative flex-1 bg-gray-100 dark:bg-[#383838] border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-100">
            <CalendarIcon className="w-4 h-4 text-cyan-500 flex-shrink-0" />
            <input
              type="date"
              max={todayISO}
              value={selectedDate}
              onChange={(e) => {
                const val = e.target.value;
                if (val > todayISO) {
                  setSelectedDate(todayISO);
                } else {
                  setSelectedDate(val);
                }
              }}
              className="bg-transparent text-xs font-bold text-gray-800 dark:text-gray-100 focus:outline-none w-full cursor-pointer"
            />
          </div>

          {/* Previous Day */}
          <button
            onClick={() => setSelectedDate((prev) => changeDateByDays(prev, -1))}
            className="w-8 h-8 rounded border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-[#333333] hover:bg-gray-200 dark:hover:bg-[#404040] flex items-center justify-center text-gray-700 dark:text-gray-200"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Today Button */}
          <button
            onClick={() => setSelectedDate(todayISO)}
            className={`px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-xs font-bold transition-colors ${
              selectedDate === todayISO
                ? 'bg-cyan-600 text-white border-cyan-500'
                : 'bg-gray-100 dark:bg-[#333333] text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-[#404040]'
            }`}
          >
            Today
          </button>

          {/* Next Day (Capped to Current Day Only) */}
          <button
            disabled={isAtTodayOrFuture}
            onClick={() => {
              if (!isAtTodayOrFuture) {
                setSelectedDate((prev) => changeDateByDays(prev, 1));
              }
            }}
            className={`w-8 h-8 rounded border flex items-center justify-center transition-colors ${
              isAtTodayOrFuture
                ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-[#2a2a2a] text-gray-400 dark:text-gray-600 opacity-50 cursor-not-allowed'
                : 'border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-[#333333] hover:bg-gray-200 dark:hover:bg-[#404040] text-gray-700 dark:text-gray-200 cursor-pointer'
            }`}
            title={isAtTodayOrFuture ? 'Cannot navigate past current day' : 'Next Day'}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Hourly Cards List */}
        <div className="space-y-3 pt-2">
          {attendance?.hours?.map((hour) => {
            // Determine status badge color
            let badgeBg = 'bg-[#38a169]';
            if (hour.status === 'Absent') badgeBg = 'bg-[#c53030]';
            if (hour.status === 'OD Internal' || hour.status === 'OD (internal)') badgeBg = 'bg-[#3182ce]';
            if (hour.status === 'OD External' || hour.status === 'OD (external)') badgeBg = 'bg-[#dd6b20]';

            return (
              <div
                key={hour.id}
                className="bg-gray-50 dark:bg-[#1e1e1e] border border-gray-200 dark:border-gray-800 rounded-lg p-3 text-xs space-y-2"
              >
                {/* Hour Title & Status Badge */}
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700/60 pb-2">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                    {hour.hourLabel}
                  </h4>
                  <span className={`${badgeBg} text-white font-bold px-2.5 py-0.5 rounded text-[11px]`}>
                    {hour.status}
                  </span>
                </div>

                {/* Hour Details Table Grid */}
                <div className="space-y-1.5 pt-1 text-gray-700 dark:text-gray-300">
                  <div className="grid grid-cols-3">
                    <span className="font-semibold text-gray-500 dark:text-gray-400">Course</span>
                    <span className="col-span-2 font-medium">{hour.subjectCode}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-semibold text-gray-500 dark:text-gray-400">Faculty</span>
                    <span className="col-span-2 font-medium">{hour.facultyName}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-semibold text-gray-500 dark:text-gray-400">Lesson</span>
                    <span className="col-span-2 font-medium">{hour.lesson}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
