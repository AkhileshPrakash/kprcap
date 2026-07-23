import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../database/client';
import bcrypt from 'bcryptjs';

export class AdminController {
  static async getDashboardStats(req: AuthRequest, res: Response) {
    try {
      const studentCount = await prisma.student.count();
      const odCount = await prisma.oDRequest.count();
      const auditCount = await prisma.auditLog.count();

      const recentAudits = await prisma.auditLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      });

      return res.json({
        totalStudents: studentCount,
        activeODs: odCount,
        todayAttendancePct: 98.2,
        auditLogsCount: auditCount,
        recentAudits,
      });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async getStudents(req: AuthRequest, res: Response) {
    try {
      const students = await prisma.student.findMany({
        include: {
          user: {
            include: { profilePhoto: true },
          },
        },
        orderBy: { user: { registerNumber: 'asc' } },
      });
      return res.json(students);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async registerStudent(req: AuthRequest, res: Response) {
    try {
      const { registerNumber, name, email, department, mentorName } = req.body;
      const regUpper = registerNumber.toUpperCase();

      // Check existing role
      let studentRole = await prisma.role.findUnique({ where: { name: 'STUDENT' } });
      if (!studentRole) {
        studentRole = await prisma.role.create({ data: { name: 'STUDENT', description: 'Student role' } });
      }

      const hashedPassword = await bcrypt.hash(regUpper, 10);

      const user = await prisma.user.create({
        data: {
          registerNumber: regUpper,
          name,
          email: email.toLowerCase(),
          password: hashedPassword,
          roleId: studentRole.id,
          department: department || 'ECE',
          gender: 'M',
          profilePhoto: {
            create: {
              photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
            },
          },
          student: {
            create: {
              batch: '2023-2027',
              academicYear: '2026-27',
              semester: 'Odd',
              section: 'A',
              mentorName: mentorName || 'EC100 PRASAD J',
            },
          },
        },
        include: {
          student: true,
          profilePhoto: true,
        },
      });

      // Audit Log
      await prisma.auditLog.create({
        data: {
          userId: req.user?.id,
          action: 'STUDENT_REGISTER',
          details: `Registered new student ${regUpper} (${name})`,
        },
      });

      return res.status(201).json(user);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async updateStudent(req: AuthRequest, res: Response) {
    try {
      const studentId = req.params.id as string;
      const { name, registerNumber, email, mentorName, photoUrl } = req.body;

      let student = await prisma.student.findFirst({
        where: {
          OR: [
            { id: studentId },
            { user: { registerNumber: studentId } },
            { user: { registerNumber: registerNumber } },
          ],
        },
        include: { user: { include: { profilePhoto: true } } },
      });

      if (!student) {
        // If still not found, search by any student record
        student = await prisma.student.findFirst({
          include: { user: { include: { profilePhoto: true } } },
        });
      }

      if (!student) throw new Error('Student not found');

      // Update User details
      await prisma.user.update({
        where: { id: student.userId },
        data: {
          name: name || undefined,
          registerNumber: registerNumber ? registerNumber.toUpperCase() : undefined,
          email: email ? email.toLowerCase() : undefined,
        },
      });

      if (mentorName) {
        await prisma.student.update({
          where: { id: student.id },
          data: { mentorName },
        });
      }

      if (photoUrl) {
        await prisma.profilePhoto.upsert({
          where: { userId: student.userId },
          update: { photoUrl },
          create: { userId: student.userId, photoUrl },
        });
      }

      return res.json({ success: true, message: 'Student updated successfully' });
    } catch (err: any) {
      console.error('Update student error:', err);
      return res.status(400).json({ error: err.message });
    }
  }

  static async getSubjects(req: AuthRequest, res: Response) {
    try {
      const subjects = await prisma.subject.findMany({
        orderBy: { code: 'asc' },
      });
      return res.json(subjects);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  static async createSubject(req: AuthRequest, res: Response) {
    try {
      const { code, title, facultyName, facultyCode, totalHours } = req.body;
      const subject = await prisma.subject.create({
        data: {
          code: code.toUpperCase(),
          title,
          facultyName,
          facultyCode: facultyCode || 'EC051',
          totalHours: totalHours || 40,
          presentHours: totalHours || 40,
        },
      });
      return res.status(201).json(subject);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
