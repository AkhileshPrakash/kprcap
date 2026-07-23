export interface User {
  id: string;
  registerNumber: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'STUDENT';
  department: string;
  gender: 'M' | 'F';
  photoUrl: string;
}

export interface Subject {
  id: string;
  code: string;
  title: string;
  facultyCode: string;
  facultyName: string;
  totalHours: number;
  presentHours: number;
  absentHours: number;
  odInternalHours: number;
  odExternalHours: number;
}

export interface AttendanceHour {
  id: string;
  hourNumber: number;
  hourLabel: string;
  subjectCode: string;
  facultyName: string;
  lesson: string;
  status: 'Present' | 'Absent' | 'OD Internal' | 'OD External' | 'OD (internal)' | 'OD (external)';
  baseStatus: 'Present' | 'Absent';
  odRequestId?: string | null;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  overallPercent: number;
  presentPercent: number;
  absentPercent: number;
  odInternalPct: number;
  odExternalPct: number;
  hours: AttendanceHour[];
}

export interface ODRequest {
  id: string;
  ticket: number;
  status: 'Approved' | 'Pending' | 'Rejected';
  academicYear: string;
  semester: string;
  user: {
    registerNumber: string;
    name: string;
    gender: string;
    role: string;
    photoUrl: string;
  };
  allAvailed: {
    internal: number;
    external: number;
  };
  category: string;
  type: 'Internal' | 'External';
  purpose: string;
  activity: string;
  venue: string;
  dates: string[];
}
