import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AttendanceController } from '../controllers/attendance.controller';
import { ODController } from '../controllers/od.controller';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Auth Routes
router.post('/auth/login', AuthController.login);
router.get('/auth/profile', authenticateToken, AuthController.getProfile);
router.put('/auth/photo', authenticateToken, AuthController.updateProfilePhoto);

// Attendance Routes
router.get('/attendance', authenticateToken, AttendanceController.getAttendance);
router.post('/attendance/hour', authenticateToken, AttendanceController.updateHour);

// OD Routes
router.get('/od', authenticateToken, ODController.getODs);
router.post('/od', authenticateToken, ODController.createOD);
router.delete('/od/:id', authenticateToken, ODController.deleteOD);

// Admin Routes
router.get('/admin/stats', authenticateToken, AdminController.getDashboardStats);
router.get('/admin/students', authenticateToken, AdminController.getStudents);
router.post('/admin/students', authenticateToken, AdminController.registerStudent);
router.put('/admin/students/:id', authenticateToken, AdminController.updateStudent);
router.get('/admin/subjects', authenticateToken, AdminController.getSubjects);
router.post('/admin/subjects', authenticateToken, AdminController.createSubject);

export default router;
