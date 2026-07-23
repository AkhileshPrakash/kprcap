import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ODService } from '../services/od.service';

export class ODController {
  static async getODs(req: AuthRequest, res: Response) {
    try {
      const regNo = (req.query.studentRegNo as string) || req.user?.registerNumber;
      const ods = await ODService.getODRequests(regNo);
      return res.json(ods);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async createOD(req: AuthRequest, res: Response) {
    try {
      const regNo = req.user?.registerNumber || '23EC046';
      const od = await ODService.createODRequest(regNo, req.body);
      return res.json(od);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async deleteOD(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const userId = (req.user?.id as string) || 'user-id';
      const result = await ODService.deleteODRequest(id, userId);
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
