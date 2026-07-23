import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { AttendanceService } from '../services/attendance.service';

export class AttendanceController {
  static async getAttendance(req: AuthRequest, res: Response) {
    try {
      const regNo = (req.query.studentRegNo as string) || req.user?.registerNumber || '23EC046';
      const date = (req.query.date as string) || '2026-07-23';

      const data = await AttendanceService.getStudentAttendance(regNo, date);
      return res.json(data);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async updateHour(req: AuthRequest, res: Response) {
    try {
      const { hourId, status } = req.body;
      const adminUserId = req.user?.id || 'admin-id';

      const result = await AttendanceService.updateHourAttendance(hourId, status, adminUserId);
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
