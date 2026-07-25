import { prisma } from '../database/client';
import { AttendanceService } from './attendance.service';

export class ODService {
  /**
   * Get all OD requests for a student or all students
   */
  static async getODRequests(studentRegNo?: string) {
    const whereClause = studentRegNo
      ? { student: { user: { registerNumber: studentRegNo } } }
      : {};

    const odRequests = await prisma.oDRequest.findMany({
      where: whereClause,
      include: {
        student: {
          include: {
            user: {
              include: { profilePhoto: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return odRequests.map((od) => ({
      id: od.id,
      ticket: od.ticketNumber,
      status: od.status,
      academicYear: od.academicYear,
      semester: od.semester,
      user: {
        registerNumber: od.student.user.registerNumber,
        name: od.student.user.name,
        gender: od.student.user.gender,
        role: 'STU',
        photoUrl: od.student.user.profilePhoto?.photoUrl || '',
      },
      allAvailed: {
        internal: od.totalAvailedInt,
        external: od.totalAvailedExt,
      },
      category: od.category,
      type: od.type,
      purpose: od.purpose,
      activity: od.activity,
      venue: od.venue,
      dates: JSON.parse(od.datesJson || '[]'),
    }));
  }

  /**
   * Submit new OD Request (Rule 9, Rule 10: Auto Approves and applies OD to Hours 1-7)
   */
  static async createODRequest(studentRegNo: string, data: {
    category: string;
    type: 'Internal' | 'External';
    venue: string;
    purpose: string;
    activity: string;
    dates: string[]; // array of DD-MM-YYYY or YYYY-MM-DD
  }) {
    const student = await prisma.student.findFirst({
      where: { user: { registerNumber: studentRegNo } },
    });

    if (!student) throw new Error('Student not found');

    // Generate ticket number
    const lastOd = await prisma.oDRequest.findFirst({
      orderBy: { ticketNumber: 'desc' },
    });
    const nextTicket = (lastOd?.ticketNumber || 3940) + 1;

    // Rule 10: Prototype automatically approves OD
    const status = 'Approved';

    // Normalize dates to YYYY-MM-DD
    const normalizedDates = data.dates.map((d) => {
      if (d.includes('-') && d.split('-')[0].length === 2) {
        const [day, month, year] = d.split('-');
        return `${year}-${month}-${day}`;
      }
      return d;
    });

    const od = await prisma.oDRequest.create({
      data: {
        studentId: student.id,
        ticketNumber: nextTicket,
        status,
        academicYear: student.academicYear,
        semester: student.semester,
        category: data.category,
        type: data.type,
        venue: data.venue,
        purpose: data.purpose,
        activity: data.activity,
        datesJson: JSON.stringify(normalizedDates),
        totalAvailedInt: data.type === 'Internal' ? 1 : 0,
        totalAvailedExt: data.type === 'External' ? (lastOd?.totalAvailedExt || 42) + normalizedDates.length : 0,
      },
    });

    // Apply OD to attendance hours for relevant dates
    // Rule 3: Mentor Hour is NEVER OD.
    // Rule 4: Only Hours 1-7 can become OD.
    // Rule 6: Show OD Internal or OD External depending on request.
    const odStatusText = data.type === 'External' ? 'OD External' : 'OD Internal';

    for (const targetDate of normalizedDates) {
      let att = await prisma.attendance.findFirst({
        where: { studentId: student.id, date: targetDate },
        include: { hours: true },
      });

      if (!att) {
        // Ensure attendance record exists for the OD date
        att = await prisma.attendance.create({
          data: {
            studentId: student.id,
            date: targetDate,
            academicYear: student.academicYear,
            semester: student.semester,
            overallPercent: 100.0,
            presentPercent: 100.0,
            absentPercent: 0.0,
            odInternalPct: 0.0,
            odExternalPct: 0.0,
            hours: {
              create: [
                { hourNumber: 0, hourLabel: 'Mentor Hour', subjectCode: 'NA', facultyName: 'EC100 PRASAD J', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 1, hourLabel: 'Hour 1', subjectCode: 'U21EC702', facultyName: 'EC051 SEETHALAKSHMI V', lesson: 'Modulation of a LED', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 2, hourLabel: 'Hour 2', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 3, hourLabel: 'Hour 3', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 4, hourLabel: 'Hour 4', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 5, hourLabel: 'Hour 5', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 6, hourLabel: 'Hour 6', subjectCode: 'NA', facultyName: 'EC088 DR. SWAMINATHAN K', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
                { hourNumber: 7, hourLabel: 'Hour 7', subjectCode: 'NA', facultyName: 'EC088 DR. SWAMINATHAN K', lesson: 'NA', status: 'Present', baseStatus: 'Present' },
              ],
            },
          },
          include: { hours: true },
        });
      }

      for (const h of att.hours) {
        // Mentor Hour (hourNumber 0) is excluded as per Rule 3!
        if (h.hourNumber >= 1 && h.hourNumber <= 7) {
          await prisma.attendanceHour.update({
            where: { id: h.id },
            data: {
              status: odStatusText,
              odRequestId: od.id,
            },
          });
        }
      }
      // Rule 2: Recalculate attendance stats automatically
      await AttendanceService.recalculateAttendanceStats(att.id);
    }

    return od;
  }

  /**
   * Delete OD Request (Rule 7: Deleting OD restores original base attendance)
   */
  static async deleteODRequest(odId: string, userId: string) {
    const od = await prisma.oDRequest.findUnique({
      where: { id: odId },
      include: { attendanceHours: true },
    });

    if (!od) throw new Error('OD Request not found');

    // Find all attendance hours linked to this OD
    const linkedHours = await prisma.attendanceHour.findMany({
      where: { odRequestId: odId },
    });

    const affectedAttendanceIds = new Set<string>();

    // Restore original baseStatus (Rule 7)
    for (const h of linkedHours) {
      affectedAttendanceIds.add(h.attendanceId);
      await prisma.attendanceHour.update({
        where: { id: h.id },
        data: {
          status: h.baseStatus, // Restores Present / Absent (Rule 5 & 7)
          odRequestId: null,
        },
      });
    }

    // Delete the OD Request
    await prisma.oDRequest.delete({
      where: { id: odId },
    });

    // Recalculate stats for all affected attendance records (Rule 2)
    for (const attId of affectedAttendanceIds) {
      await AttendanceService.recalculateAttendanceStats(attId);
    }

    // Audit log
    const user = await prisma.user.findFirst({
      where: { OR: [{ id: userId }, { registerNumber: userId }] },
    });

    if (user) {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'DELETE_OD',
          details: `Deleted OD Request Ticket #${od.ticketNumber}. Restored original attendance.`,
        },
      });
    }

    return { success: true, message: 'OD deleted and attendance restored' };
  }
}
