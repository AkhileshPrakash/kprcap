import React, { useState, useEffect } from 'react';
import {
  Shield,
  CheckCircle,
  Users,
  Clock,
  FileText,
  Trash2,
  BookOpen,
  UserPlus,
  Camera,
  PlusCircle,
  Edit3,
  ChevronRight,
  X,
  Search,
  Check,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import { AttendanceRecord, ODRequest, Subject } from '../types';

interface StudentItem {
  id: string;
  registerNumber: string;
  name: string;
  email: string;
  department: string;
  mentorName: string;
  photoUrl: string;
  overallPercent: number;
}

export const AdminPage: React.FC = () => {
  // Real Global Student List State
  const [students, setStudents] = useState<StudentItem[]>([
    {
      id: 'stu-1',
      registerNumber: '23EC046',
      name: 'JAWAHAR K R',
      email: '23ec046@kpriet.ac.in',
      department: 'ECE',
      mentorName: 'EC100 PRASAD J',
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      overallPercent: 100.0,
    },
    {
      id: 'stu-2',
      registerNumber: '23EC009',
      name: 'AKHILESH P P',
      email: '23ec009@kpriet.ac.in',
      department: 'ECE',
      mentorName: 'EC100 PRASAD J',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      overallPercent: 96.5,
    },
  ]);

  // Selected Task View ('overview' | 'attendance' | 'students' | 'subjects' | 'od')
  const [openTask, setOpenTask] = useState<'overview' | 'attendance' | 'students' | 'subjects' | 'od'>('overview');

  // Selected Student for Attendance Editing
  const [targetStudentReg, setTargetStudentReg] = useState('23EC046');
  const [attendance, setAttendance] = useState<AttendanceRecord | null>(null);
  const [odRequests, setOdRequests] = useState<ODRequest[]>([]);

  // Subjects List State
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: 'sub-1', code: 'U21CYX06', title: 'Chemistry for Electronics', facultyCode: 'EC088', facultyName: 'DR. SWAMINATHAN K', totalHours: 42, presentHours: 40, absentHours: 0, odInternalHours: 0, odExternalHours: 2 },
    { id: 'sub-2', code: 'U21EC701', title: 'Optical Communication', facultyCode: 'EC051', facultyName: 'SEETHALAKSHMI V', totalHours: 45, presentHours: 45, absentHours: 0, odInternalHours: 0, odExternalHours: 0 },
    { id: 'sub-3', code: 'U21EC702', title: 'VLSI Design', facultyCode: 'EC100', facultyName: 'PRASAD J', totalHours: 40, presentHours: 38, absentHours: 2, odInternalHours: 0, odExternalHours: 0 },
    { id: 'sub-4', code: 'U21EC704', title: 'Embedded Systems', facultyCode: 'EC081', facultyName: 'MURALIDHARAN J', totalHours: 44, presentHours: 42, absentHours: 0, odInternalHours: 0, odExternalHours: 2 },
  ]);

  // Feedback Notification
  const [updateMsg, setUpdateMsg] = useState('');

  // --- Student Registration Modal State ---
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [regForm, setRegForm] = useState({ registerNumber: '', name: '', email: '', mentorName: 'EC100 PRASAD J' });

  // --- Edit Student & Photo Modal State ---
  const [editingStudent, setEditingStudent] = useState<StudentItem | null>(null);
  const [editForm, setEditForm] = useState({ name: '', registerNumber: '', email: '', mentorName: '', photoUrl: '' });

  // --- Add Subject Modal State ---
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subForm, setSubForm] = useState({ code: '', title: '', facultyName: '', facultyCode: 'EC051', totalHours: 40 });

  // Load Real Students from Database
  const loadStudents = async () => {
    try {
      const res = await api.getStudents();
      if (res && Array.isArray(res) && res.length > 0) {
        const mapped: StudentItem[] = res.map((s: any) => ({
          id: s.id,
          registerNumber: s.user.registerNumber,
          name: s.user.name,
          email: s.user.email,
          department: s.user.department || 'ECE',
          mentorName: s.mentorName || 'EC100 PRASAD J',
          photoUrl: s.user.profilePhoto?.photoUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
          overallPercent: 100.0,
        }));
        setStudents(mapped);
      }
    } catch (err) {
      console.error('Failed to load students from DB', err);
    }
  };

  // Load Real Subjects from Database
  const loadSubjects = async () => {
    try {
      const res = await api.getSubjects();
      if (res && Array.isArray(res) && res.length > 0) {
        setSubjects(res);
      }
    } catch (err) {
      console.error('Failed to load subjects from DB', err);
    }
  };

  const [adminTargetDate, setAdminTargetDate] = useState<string>(() => new Date().toISOString().split('T')[0]);

  // Load Attendance
  const loadStudentAttendance = async () => {
    try {
      const res = await api.getAttendance(targetStudentReg, adminTargetDate);
      setAttendance(res.attendance);
    } catch (err) {
      console.error(err);
    }
  };

  // Load OD Requests
  const loadODRequests = async () => {
    try {
      const ods = await api.getODs();
      setOdRequests(ods);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStudents();
    loadSubjects();
    loadODRequests();
  }, []);

  useEffect(() => {
    loadStudentAttendance();
  }, [targetStudentReg, adminTargetDate]);

  // 1. REGISTER NEW STUDENT IN DATABASE
  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.registerNumber || !regForm.name) return;

    try {
      await api.registerStudent({
        registerNumber: regForm.registerNumber,
        name: regForm.name,
        email: regForm.email,
        mentorName: regForm.mentorName,
      });

      setUpdateMsg(`Registered student ${regForm.registerNumber.toUpperCase()}! Saved to Database.`);
      await loadStudents();
      setIsRegisterModalOpen(false);
      setRegForm({ registerNumber: '', name: '', email: '', mentorName: 'EC100 PRASAD J' });
      setTimeout(() => setUpdateMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to register student in database');
    }
  };

  // 2. OPEN STUDENT EDIT MODAL
  const handleOpenEditStudent = (student: StudentItem) => {
    setEditingStudent(student);
    setEditForm({
      name: student.name,
      registerNumber: student.registerNumber,
      email: student.email,
      mentorName: student.mentorName,
      photoUrl: student.photoUrl,
    });
  };

  // SAVE STUDENT DETAILS & PHOTO TO DATABASE
  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
      await api.updateStudent(editingStudent.id, {
        name: editForm.name,
        registerNumber: editForm.registerNumber,
        email: editForm.email,
        mentorName: editForm.mentorName,
        photoUrl: editForm.photoUrl,
      });

      setUpdateMsg(`Updated details & photo for ${editForm.registerNumber.toUpperCase()}! Saved to Database.`);
      await loadStudents();
      setEditingStudent(null);
      setTimeout(() => setUpdateMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update student in database');
    }
  };

  // 3. ADD NEW SUBJECT TO DATABASE
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subForm.code || !subForm.title || !subForm.facultyName) return;

    try {
      await api.createSubject({
        code: subForm.code,
        title: subForm.title,
        facultyName: subForm.facultyName,
        facultyCode: subForm.facultyCode,
        totalHours: subForm.totalHours,
      });

      setUpdateMsg(`Added subject ${subForm.code.toUpperCase()}! Saved to Database.`);
      await loadSubjects();
      setIsSubjectModalOpen(false);
      setSubForm({ code: '', title: '', facultyName: '', facultyCode: 'EC051', totalHours: 40 });
      setTimeout(() => setUpdateMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to create subject in database');
    }
  };

  // 4. ATTENDANCE & OD EDITING (Rule 1 & Rule 3)
  const handleHourStatusChange = async (hourId: string, hourNumber: number, newStatus: string) => {
    if (hourNumber === 0 && (newStatus.includes('OD'))) {
      alert('Rule 3 Violation: Mentor Hour (Hour 0) can NEVER be set to OD!');
      return;
    }

    try {
      await api.updateHourAttendance(hourId, newStatus);
      setUpdateMsg(`Updated Hour ${hourNumber} to ${newStatus}. Percentages recalculated!`);
      loadStudentAttendance();
      setTimeout(() => setUpdateMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update hour attendance');
    }
  };

  // 5. DELETE OD
  const handleDeleteOD = async (odId: string, ticketNum: number) => {
    if (window.confirm(`Delete OD Ticket #${ticketNum}? (Restores base attendance)`)) {
      try {
        await api.deleteOD(odId);
        loadODRequests();
        loadStudentAttendance();
        setUpdateMsg(`Deleted OD Ticket #${ticketNum}! Base attendance restored.`);
        setTimeout(() => setUpdateMsg(''), 4000);
      } catch (err) {
        alert('Failed to delete OD request.');
      }
    }
  };

  return (
    <div className="max-w-md mx-auto p-3 space-y-4 pb-16 text-gray-900 dark:text-gray-100">
      {/* Top HOD Banner */}
      <div className="bg-[#173e4d] text-white p-4 rounded-xl shadow-lg border border-cyan-900/60">
        <div className="flex items-center justify-between border-b border-cyan-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-cyan-600/30 flex items-center justify-center border border-cyan-400/40">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-wide">
                Admin Control Portal
              </h1>
              <p className="text-xs text-cyan-300">
                Department Governance Platform
              </p>
            </div>
          </div>

          <span className="bg-[#38a169] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
            Active HOD
          </span>
        </div>

        {/* Dashboard Real Total Student Count */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-1 text-center">
          <div className="bg-[#112a35] p-2 rounded-lg border border-cyan-900/50">
            <span className="text-[10px] text-gray-400 font-semibold block uppercase">Total Students</span>
            <span className="text-base font-extrabold text-cyan-300">{students.length}</span>
          </div>
          <div className="bg-[#112a35] p-2 rounded-lg border border-cyan-900/50">
            <span className="text-[10px] text-gray-400 font-semibold block uppercase">Active ODs</span>
            <span className="text-base font-extrabold text-orange-400">{odRequests.length}</span>
          </div>
          <div className="bg-[#112a35] p-2 rounded-lg border border-cyan-900/50">
            <span className="text-[10px] text-gray-400 font-semibold block uppercase">Total Subjects</span>
            <span className="text-base font-extrabold text-emerald-400">{subjects.length}</span>
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      {updateMsg && (
        <div className="bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 shadow">
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{updateMsg}</span>
        </div>
      )}

      {/* Back to All Blocks Navigation */}
      {openTask !== 'overview' && (
        <button
          onClick={() => setOpenTask('overview')}
          className="text-xs text-cyan-400 font-bold flex items-center gap-1 hover:underline bg-[#262626] border border-gray-800 px-3 py-1.5 rounded-lg"
        >
          ← Back to All Admin Blocks
        </button>
      )}

      {/* 4 MAIN ADMIN BLOCKS (OVERVIEW SCREEN) */}
      {(openTask === 'overview' || openTask === 'attendance') && (
        <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700/60 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                <Clock className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-white">1. Attendance Management Block</h2>
            </div>
            <button
              onClick={() => setOpenTask(openTask === 'attendance' ? 'overview' : 'attendance')}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-1 shadow"
            >
              <span>{openTask === 'attendance' ? 'Close' : 'Open Task'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-gray-400">
            Select specific student to view daily hours, edit attendance status (Present, Absent, OD Int, OD Ext).
          </p>

          {/* OPEN TASK WORKSPACE: ATTENDANCE */}
          {openTask === 'attendance' && (
            <div className="space-y-4 pt-2 border-t border-gray-700/60">
              {/* Student & Date Selector Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300">Select Student:</label>
                  <select
                    value={targetStudentReg}
                    onChange={(e) => setTargetStudentReg(e.target.value)}
                    className="w-full bg-[#1e1e1e] border border-gray-700 text-white text-xs font-bold rounded-lg p-2.5 focus:outline-none focus:border-cyan-400"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.registerNumber}>
                        {s.registerNumber} - {s.name} (Overall: {s.overallPercent}%)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300">Select Attendance Date:</label>
                  <input
                    type="date"
                    value={adminTargetDate}
                    onChange={(e) => setAdminTargetDate(e.target.value)}
                    className="w-full bg-[#1e1e1e] border border-gray-700 text-white text-xs font-bold rounded-lg p-2.5 focus:outline-none focus:border-cyan-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Attendance Statistics */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-[#1e1e1e] p-2 rounded border border-gray-800">
                  <span className="block text-gray-400 text-[10px]">Overall</span>
                  <span className="font-extrabold text-emerald-400">{attendance?.overallPercent}%</span>
                </div>
                <div className="bg-[#1e1e1e] p-2 rounded border border-gray-800">
                  <span className="block text-gray-400 text-[10px]">Present</span>
                  <span className="font-extrabold text-emerald-400">{attendance?.presentPercent}%</span>
                </div>
                <div className="bg-[#1e1e1e] p-2 rounded border border-gray-800">
                  <span className="block text-gray-400 text-[10px]">Absent</span>
                  <span className="font-extrabold text-red-400">{attendance?.absentPercent}%</span>
                </div>
                <div className="bg-[#1e1e1e] p-2 rounded border border-gray-800">
                  <span className="block text-gray-400 text-[10px]">OD Ext</span>
                  <span className="font-extrabold text-orange-400">{attendance?.odExternalPct}%</span>
                </div>
              </div>

              {/* Hourly Breakdown */}
              <div className="space-y-2">
                {attendance?.hours?.map((h) => (
                  <div key={h.id} className="bg-[#1e1e1e] border border-gray-800 p-2.5 rounded-lg space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{h.hourLabel} ({h.subjectCode})</span>
                      <span className="font-extrabold text-emerald-400">{h.status}</span>
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      <button
                        onClick={() => handleHourStatusChange(h.id, h.hourNumber, 'Present')}
                        className={`py-1 text-[10px] font-bold rounded ${
                          h.status === 'Present' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() => handleHourStatusChange(h.id, h.hourNumber, 'Absent')}
                        className={`py-1 text-[10px] font-bold rounded ${
                          h.status === 'Absent' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        Absent
                      </button>
                      <button
                        onClick={() => handleHourStatusChange(h.id, h.hourNumber, 'OD Internal')}
                        disabled={h.hourNumber === 0}
                        className={`py-1 text-[10px] font-bold rounded ${
                          h.hourNumber === 0 ? 'opacity-30 cursor-not-allowed bg-gray-900 text-gray-600' : h.status === 'OD Internal' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        OD Int
                      </button>
                      <button
                        onClick={() => handleHourStatusChange(h.id, h.hourNumber, 'OD External')}
                        disabled={h.hourNumber === 0}
                        className={`py-1 text-[10px] font-bold rounded ${
                          h.hourNumber === 0 ? 'opacity-30 cursor-not-allowed bg-gray-900 text-gray-600' : h.status === 'OD External' ? 'bg-orange-600 text-white' : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        OD Ext
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* BLOCK 2: STUDENTS BLOCK */}
      {(openTask === 'overview' || openTask === 'students') && (
        <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700/60 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <Users className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-white">2. Students Management Block</h2>
            </div>
            <button
              onClick={() => setOpenTask(openTask === 'students' ? 'overview' : 'students')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-1 shadow"
            >
              <span>{openTask === 'students' ? 'Close' : 'Open Task'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-gray-400">
            View all enrolled students, register new students, edit student details, and change individual student photos.
          </p>

          {/* OPEN TASK WORKSPACE: STUDENTS */}
          {openTask === 'students' && (
            <div className="space-y-3 pt-2 border-t border-gray-700/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-300">Enrolled Roster ({students.length} Total)</span>
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-1 shadow"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Register Student
                </button>
              </div>

              {/* Roster Cards */}
              {students.map((s) => (
                <div key={s.id} className="bg-[#1e1e1e] border border-gray-800 p-3 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-cyan-400 flex-shrink-0 bg-[#262626] flex items-center justify-center relative">
                      {s.photoUrl ? (
                        <img
                          src={s.photoUrl}
                          alt={s.name}
                          className="w-full h-full object-cover relative z-10"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : null}
                      <span className="absolute text-[9px] font-bold text-cyan-300 uppercase">
                        {s.name ? s.name.split(' ')[0] : s.registerNumber}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{s.registerNumber} - {s.name}</h4>
                      <p className="text-[10px] text-gray-400">{s.email}</p>
                      <p className="text-[10px] text-gray-500">Mentor: {s.mentorName}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenEditStudent(s)}
                    className="bg-[#2a2a2a] hover:bg-[#333] border border-gray-700 text-cyan-300 text-xs font-bold px-2.5 py-1.5 rounded flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BLOCK 3: SUBJECTS BLOCK */}
      {(openTask === 'overview' || openTask === 'subjects') && (
        <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700/60 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-white">3. Subjects Management Block</h2>
            </div>
            <button
              onClick={() => setOpenTask(openTask === 'subjects' ? 'overview' : 'subjects')}
              className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-1 shadow"
            >
              <span>{openTask === 'subjects' ? 'Close' : 'Open Task'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-gray-400">
            Catalog courses, assign staff faculty names with subject codes, and add new subjects to department.
          </p>

          {/* OPEN TASK WORKSPACE: SUBJECTS */}
          {openTask === 'subjects' && (
            <div className="space-y-3 pt-2 border-t border-gray-700/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-300">Department Catalog ({subjects.length} Subjects)</span>
                <button
                  onClick={() => setIsSubjectModalOpen(true)}
                  className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-1 shadow"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Add Subject
                </button>
              </div>

              {subjects.map((sub) => (
                <div key={sub.id} className="bg-[#1e1e1e] border border-gray-800 p-3 rounded-lg space-y-1.5">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-1">
                    <span className="font-extrabold text-xs text-white">{sub.code} - {sub.title}</span>
                    <span className="bg-purple-950 text-purple-300 text-[10px] font-bold px-2 py-0.5 rounded">{sub.totalHours} Hours</span>
                  </div>
                  <p className="text-xs text-gray-300"><strong>Staff / Faculty:</strong> {sub.facultyName} ({sub.facultyCode})</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BLOCK 4: OD REQUESTS BLOCK */}
      {(openTask === 'overview' || openTask === 'od') && (
        <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700/60 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                <FileText className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-white">4. OD Requests Governance Block</h2>
            </div>
            <button
              onClick={() => setOpenTask(openTask === 'od' ? 'overview' : 'od')}
              className="bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-1 shadow"
            >
              <span>{openTask === 'od' ? 'Close' : 'Open Task'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-gray-400">
            Review student OD applications, view venue/dates details, and delete OD requests to restore original attendance.
          </p>

          {/* OPEN TASK WORKSPACE: OD REQUESTS */}
          {openTask === 'od' && (
            <div className="space-y-3 pt-2 border-t border-gray-700/60">
              {odRequests.map((od) => (
                <div key={od.id} className="bg-[#1e1e1e] border border-gray-800 p-3 rounded-lg space-y-2">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-1">
                    <span className="font-extrabold text-xs text-white">Ticket #{od.ticket}</span>
                    <span className="bg-emerald-950 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded">{od.status}</span>
                  </div>
                  <div className="text-xs space-y-1 text-gray-300">
                    <p><strong>Student:</strong> {od.user.name} ({od.user.registerNumber})</p>
                    <p><strong>Purpose:</strong> {od.purpose}</p>
                    <p><strong>Venue:</strong> {od.venue}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-800 flex justify-end">
                    <button
                      onClick={() => handleDeleteOD(od.id, od.ticket)}
                      className="bg-red-900/40 hover:bg-red-900/80 text-red-300 border border-red-700/50 text-xs font-bold px-3 py-1 rounded flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete OD
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: REGISTER NEW STUDENT */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-5 w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-700 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-cyan-400" /> Register New Student
              </h3>
              <button onClick={() => setIsRegisterModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterStudent} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Register Number</label>
                <input
                  type="text"
                  required
                  value={regForm.registerNumber}
                  onChange={(e) => setRegForm({ ...regForm, registerNumber: e.target.value })}
                  placeholder="e.g. 23EC099"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  placeholder="e.g. PRIYA S"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Email Address</label>
                <input
                  type="email"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  placeholder="e.g. 23ec099@kpriet.ac.in"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Mentor Name</label>
                <input
                  type="text"
                  value={regForm.mentorName}
                  onChange={(e) => setRegForm({ ...regForm, mentorName: e.target.value })}
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 rounded shadow mt-2"
              >
                Register & Update System
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT SPECIFIC STUDENT DETAILS & PHOTO */}
      {editingStudent && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-5 w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-700 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-emerald-400" /> Edit Student Details & Photo
              </h3>
              <button onClick={() => setEditingStudent(null)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="space-y-3 text-xs">
              {/* Photo Editing Box */}
              <div className="text-center space-y-2 bg-[#262626] p-3 rounded-lg border border-gray-800">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-400 mx-auto shadow">
                  <img src={editForm.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-gray-300">Upload Photo File:</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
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
                                const compressed = canvas.toDataURL('image/jpeg', 0.85);
                                setEditForm((prev) => ({ ...prev, photoUrl: compressed }));
                              } else {
                                setEditForm((prev) => ({ ...prev, photoUrl: event.target?.result as string }));
                              }
                            };
                            img.src = event.target?.result as string;
                          };
                          reader.readAsDataURL(file);
                        } catch (err) {
                          console.error('File compression failed', err);
                        }
                      }
                    }}
                    className="w-full bg-[#1e1e1e] text-gray-400 text-[10px] p-1 rounded border border-gray-700"
                  />
                  <label className="block text-[11px] font-bold text-gray-300 mt-2">Or Paste Photo URL:</label>
                  <input
                    type="text"
                    value={editForm.photoUrl}
                    onChange={(e) => setEditForm({ ...editForm, photoUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[#1e1e1e] text-white text-[11px] p-1.5 rounded border border-gray-700 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Register Number</label>
                <input
                  type="text"
                  required
                  value={editForm.registerNumber}
                  onChange={(e) => setEditForm({ ...editForm, registerNumber: e.target.value })}
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Mentor Name</label>
                <input
                  type="text"
                  value={editForm.mentorName}
                  onChange={(e) => setEditForm({ ...editForm, mentorName: e.target.value })}
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded shadow mt-2"
              >
                Save Details & Photo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD NEW SUBJECT */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-5 w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-700 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-purple-400" /> Add Subject & Staff Name
              </h3>
              <button onClick={() => setIsSubjectModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubject} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-300 mb-1">Subject Code</label>
                <input
                  type="text"
                  required
                  value={subForm.code}
                  onChange={(e) => setSubForm({ ...subForm, code: e.target.value })}
                  placeholder="e.g. U21EC705"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Subject Title</label>
                <input
                  type="text"
                  required
                  value={subForm.title}
                  onChange={(e) => setSubForm({ ...subForm, title: e.target.value })}
                  placeholder="e.g. Wireless Sensor Networks"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Staff / Faculty Name</label>
                <input
                  type="text"
                  required
                  value={subForm.facultyName}
                  onChange={(e) => setSubForm({ ...subForm, facultyName: e.target.value })}
                  placeholder="e.g. DR. SWAMINATHAN K"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Faculty Code</label>
                <input
                  type="text"
                  value={subForm.facultyCode}
                  onChange={(e) => setSubForm({ ...subForm, facultyCode: e.target.value })}
                  placeholder="e.g. EC088"
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-1">Total Course Hours</label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={subForm.totalHours}
                  onChange={(e) => setSubForm({ ...subForm, totalHours: parseInt(e.target.value) })}
                  className="w-full bg-[#282828] border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 rounded shadow mt-2"
              >
                Add Subject & Staff
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
