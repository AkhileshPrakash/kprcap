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

    const todayStr = new Date().toISOString().split('T')[0];
    const targetDate = date || todayStr;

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
      // Check if an approved OD exists for this student and targetDate
      const allStudentOds = await prisma.oDRequest.findMany({
        where: {
          studentId: student.id,
          status: 'Approved',
        },
      });

      let isOdApprovedForDate = false;
      let odStatusText = 'Present';
      let odId: string | null = null;

      for (const odItem of allStudentOds) {
        const dates: string[] = JSON.parse(odItem.datesJson || '[]');
        if (dates.includes(targetDate)) {
          isOdApprovedForDate = true;
          odStatusText = odItem.type === 'External' ? 'OD External' : 'OD Internal';
          odId = odItem.id;
          break;
        }
      }

      // Create default daily timetable if not existing
      attendance = await prisma.attendance.create({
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
              { hourNumber: 1, hourLabel: 'Hour 1', subjectCode: 'U21EC702', facultyName: 'EC051 SEETHALAKSHMI V', lesson: 'Modulation of a LED', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
              { hourNumber: 2, hourLabel: 'Hour 2', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
              { hourNumber: 3, hourLabel: 'Hour 3', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
              { hourNumber: 4, hourLabel: 'Hour 4', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
              { hourNumber: 5, hourLabel: 'Hour 5', subjectCode: 'NA', facultyName: 'EC081 MURALIDHARAN J', lesson: 'NA', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
              { hourNumber: 6, hourLabel: 'Hour 6', subjectCode: 'NA', facultyName: 'EC088 DR. SWAMINATHAN K', lesson: 'NA', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
              { hourNumber: 7, hourLabel: 'Hour 7', subjectCode: 'NA', facultyName: 'EC088 DR. SWAMINATHAN K', lesson: 'NA', status: isOdApprovedForDate ? odStatusText : 'Present', baseStatus: 'Present', odRequestId: isOdApprovedForDate ? odId : null },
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

      if (isOdApprovedForDate && attendance) {
        await this.recalculateAttendanceStats(attendance.id);
        const refreshed = await prisma.attendance.findUnique({
          where: { id: attendance.id },
          include: {
            hours: {
              orderBy: { hourNumber: 'asc' },
              include: { subject: true },
            },
          },
        });
        if (refreshed) attendance = refreshed;
      }
    }

    // Calculate cumulative attendance stats for this student across ALL records
    const allStudentHours = await prisma.attendanceHour.findMany({
      where: { attendance: { studentId: student.id } },
    });

    if (allStudentHours.length > 0 && attendance) {
      const totalH = allStudentHours.length;
      let presentH = 0;
      let absentH = 0;
      let odIntH = 0;
      let odExtH = 0;

      for (const h of allStudentHours) {
        if (h.status === 'Present') presentH++;
        else if (h.status === 'Absent') absentH++;
        else if (h.status === 'OD Internal') odIntH++;
        else if (h.status === 'OD External') odExtH++;
      }

      attendance.presentPercent = parseFloat(((presentH / totalH) * 100).toFixed(2));
      attendance.absentPercent = parseFloat(((absentH / totalH) * 100).toFixed(2));
      attendance.odInternalPct = parseFloat(((odIntH / totalH) * 100).toFixed(2));
      attendance.odExternalPct = parseFloat(((odExtH / totalH) * 100).toFixed(2));
      attendance.overallPercent = parseFloat((((presentH + odIntH + odExtH) / totalH) * 100).toFixed(2));
    }

    // Get subject-wise summaries for this student
    const subjects = await prisma.subject.findMany();
    const updatedSubjects = await Promise.all(
      subjects.map(async (sub) => {
        const subHours = await prisma.attendanceHour.findMany({
          where: {
            attendance: { studentId: student.id },
            OR: [{ subjectId: sub.id }, { subjectCode: sub.code }],
          },
        });

        if (subHours.length === 0) return sub;

        let sPresent = 0;
        let sAbsent = 0;
        let sOdInt = 0;
        let sOdExt = 0;

        for (const sh of subHours) {
          if (sh.status === 'Present') sPresent++;
          else if (sh.status === 'Absent') sAbsent++;
          else if (sh.status === 'OD Internal') sOdInt++;
          else if (sh.status === 'OD External') sOdExt++;
        }

        return {
          ...sub,
          totalHours: subHours.length,
          presentHours: sPresent,
          absentHours: sAbsent,
          odInternalHours: sOdInt,
          odExternalHours: sOdExt,
        };
      })
    );

    return {
      student: {
        registerNumber: student.user.registerNumber,
        name: student.user.name,
        photoUrl: student.user.profilePhoto?.photoUrl || '',
        academicYear: student.academicYear,
        semester: student.semester,
      },
      attendance,
      subjects: updatedSubjects,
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
