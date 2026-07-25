import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { AuthService } from '../services/auth.service';

export class AuthController {
  static async login(req: AuthRequest, res: Response) {
    try {
      const { registerNumber, password } = req.body;
      const result = await AuthService.login(registerNumber, password);
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message || 'Login failed' });
    }
  }

  static async getProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || '';
      const profile = await AuthService.getProfile(userId);
      return res.json(profile);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async updateProfilePhoto(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || req.user?.registerNumber || '';
      const { photoUrl } = req.body;
      const updated = await AuthService.updateProfilePhoto(userId, photoUrl);
      return res.json(updated);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
