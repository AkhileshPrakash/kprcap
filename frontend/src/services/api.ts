import { AttendanceRecord, ODRequest, Subject, User } from '../types';

const rawEnvUrl = ((import.meta as any).env?.VITE_API_URL || 'http://localhost:5000').trim().replace(/\/$/, '');
const API_BASE = rawEnvUrl.endsWith('/api') ? rawEnvUrl : `${rawEnvUrl}/api`;

const handleResponse = async (res: Response, fallbackErrorMsg: string) => {
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || errData.message || fallbackErrorMsg);
  }
  return res.json();
};

const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('kprcap_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  async login(registerNumber: string, passwordInput: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ registerNumber, password: passwordInput }),
    });
    return handleResponse(res, 'Login failed');
  },

  async getProfile() {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to fetch user profile');
  },

  async updateProfilePhoto(photoUrl: string) {
    const res = await fetch(`${API_BASE}/auth/photo`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ photoUrl }),
    });
    return handleResponse(res, 'Failed to update profile photo');
  },

  // Attendance
  async getAttendance(studentRegNo?: string, date?: string): Promise<{
    student: { registerNumber: string; name: string; photoUrl: string; academicYear: string; semester: string };
    attendance: AttendanceRecord;
    subjects: Subject[];
  }> {
    const params = new URLSearchParams();
    if (studentRegNo) params.append('studentRegNo', studentRegNo);
    if (date) params.append('date', date);

    const res = await fetch(`${API_BASE}/attendance?${params.toString()}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to fetch attendance');
  },

  async updateHourAttendance(hourId: string, status: string) {
    const res = await fetch(`${API_BASE}/attendance/hour`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ hourId, status }),
    });
    return handleResponse(res, 'Failed to update attendance hour');
  },

  // OD Requests
  async getODs(studentRegNo?: string): Promise<ODRequest[]> {
    const params = new URLSearchParams();
    if (studentRegNo) params.append('studentRegNo', studentRegNo);

    const res = await fetch(`${API_BASE}/od?${params.toString()}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to fetch OD requests');
  },

  async createOD(data: {
    category: string;
    type: 'Internal' | 'External';
    venue: string;
    purpose: string;
    activity: string;
    dates: string[];
  }) {
    const res = await fetch(`${API_BASE}/od`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to submit OD request');
  },

  async deleteOD(odId: string) {
    const res = await fetch(`${API_BASE}/od/${odId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to delete OD request');
  },

  // Admin Module
  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to fetch admin stats');
  },

  async getStudents() {
    const res = await fetch(`${API_BASE}/admin/students`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to fetch student roster');
  },

  async registerStudent(data: { registerNumber: string; name: string; email: string; department?: string; mentorName?: string }) {
    const res = await fetch(`${API_BASE}/admin/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to register student');
  },

  async updateStudent(id: string, data: { name?: string; registerNumber?: string; email?: string; mentorName?: string; photoUrl?: string }) {
    const res = await fetch(`${API_BASE}/admin/students/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update student details');
  },

  async getSubjects(): Promise<Subject[]> {
    const res = await fetch(`${API_BASE}/admin/subjects`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res, 'Failed to fetch subjects');
  },

  async createSubject(data: { code: string; title: string; facultyName: string; facultyCode?: string; totalHours?: number }) {
    const res = await fetch(`${API_BASE}/admin/subjects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create subject');
  },
};
