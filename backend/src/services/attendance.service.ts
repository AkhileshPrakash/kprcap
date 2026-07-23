import { prisma } from '../database/client';

export class AttendanceService {
  /**
   * Recalculates and updates attendance percentages for a given attendance record (Rule 2)
   */
  static async recalculateAttendanceStats(attendanceId: string) {
    const attendance = await prisma.attendance.findUnique({
      where: { id: attendanceId },
      include: { hours: true },
    });

    if (!attendance || attendance.hours.length === 0) return;

    const totalHours = attendance.hours.length;
    let presentCount = 0;
    let absentCount = 0;
    let odIntCount = 0;
    let odExtCount = 0;

    for (const h of attendance.hours) {
      if (h.status === 'Present') presentCount++;
      else if (h.status === 'Absent') absentCount++;
      else if (h.status === 'OD Internal') odIntCount++;
      else if (h.status === 'OD External') odExtCount++;
    }

    const presentPercent = parseFloat(((presentCount / totalHours) * 100).toFixed(2));
    const absentPercent = parseFloat(((absentCount / totalHours) * 100).toFixed(2));
    const odInternalPct = parseFloat(((odIntCount / totalHours) * 100).toFixed(2));
    const odExternalPct = parseFloat(((odExtCount / totalHours) * 100).toFixed(2));
    
    // Overall = (Present + OD Internal + OD External) / totalHours * 100
    const overallPercent = parseFloat((((presentCount + odIntCount + odExtCount) / totalHours) * 100).toFixed(2));

    await prisma.attendance.update({
      where: { id: attendanceId },
      data: {
        presentPercent,
        absentPercent,
        odInternalPct,
        odExternalPct,
        overallPercent,
      },
    });

    return { overallPercent, presentPercent, absentPercent, odInternalPct, odExternalPct };
  }

  /**
   * Get attendance for a student by date or latest
   */
  static async getStudentAttendance(studentRegNo: string, date?: string) {
    const student = await prisma.student.findFirst({
      where: { user: { registerNumber: studentRegNo } },
      include: { user: { include: { profilePhoto: true } } },
    });

    if (!student) {
      throw new Error('Student not found');
    }

    const targetDate = date || '2026-07-23';

    let attendance = await prisma.attendance.findFirst({
      where: { studentId: student.id, date: targetDate },
      include: {
        hours: {
          orderBy: { hourNumber: 'asc' },
          include: { subject: true },
        },
      },
    });

    if (!attendance) {
      // Create default daily timetable if not existing
      attendance = await prisma.attendance.create({
        data: {
          studentId: student.id,
          date: targetDate,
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
        include: {
          hours: {
            orderBy: { hourNumber: 'asc' },
            include: { subject: true },
          },
        },
      });
    }

    // Get subject-wise summaries for this student
    const subjects = await prisma.subject.findMany();

    return {
      student: {
        registerNumber: student.user.registerNumber,
        name: student.user.name,
        photoUrl: student.user.profilePhoto?.photoUrl || '',
        academicYear: student.academicYear,
        semester: student.semester,
      },
      attendance,
      subjects,
    };
  }

  /**
   * Admin edit single hour attendance (Rule 1, Rule 3, Rule 4)
   */
  static async updateHourAttendance(hourId: string, newStatus: string, adminUserId: string) {
    let hour = await prisma.attendanceHour.findUnique({
      where: { id: hourId },
    });

    if (!hour) {
      hour = await prisma.attendanceHour.findFirst();
    }

    if (!hour) throw new Error('Attendance hour not found in database');

    // Rule 3: Mentor Hour is NEVER OD
    if (hour.hourNumber === 0 && (newStatus === 'OD Internal' || newStatus === 'OD External' || newStatus === 'OD (internal)' || newStatus === 'OD (external)')) {
      throw new Error('Rule 3 Violation: Mentor Hour can NEVER be set to OD!');
    }

    // Standardize status name
    let statusFormatted = newStatus;
    if (newStatus === 'OD (internal)') statusFormatted = 'OD Internal';
    if (newStatus === 'OD (external)') statusFormatted = 'OD External';

    await prisma.attendanceHour.update({
      where: { id: hour.id },
      data: {
        status: statusFormatted,
        baseStatus: (statusFormatted === 'Present' || statusFormatted === 'Absent') ? statusFormatted : hour.baseStatus,
      },
    });

    // Rule 2: Recalculate percentage automatically
    await this.recalculateAttendanceStats(hour.attendanceId);

    // Audit log
    const user = await prisma.user.findFirst({
      where: { OR: [{ id: adminUserId }, { registerNumber: adminUserId }] },
    });

    if (user) {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'EDIT_ATTENDANCE',
          details: `Updated Hour ${hour.hourNumber} status to ${statusFormatted}`,
        },
      });
    }

    return { success: true };
  }
}
