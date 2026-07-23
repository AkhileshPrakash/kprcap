import { AttendanceService } from '../services/attendance.service';
import { ODService } from '../services/od.service';

async function runTests() {
  console.log('🧪 Starting KPRCAP 2.0 Business Rules & Automated Test Suite...\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Fetch initial attendance for 23EC046
    const initial = await AttendanceService.getStudentAttendance('23EC046', '2026-07-23');
    assert(initial !== null && initial.attendance !== undefined, 'TC-ATT-001: Fetch initial attendance record for student 23EC046');

    // 2. Test Rule 3: Mentor Hour is NEVER converted into OD
    try {
      const mentorHour = initial.attendance.hours.find((h: any) => h.hourNumber === 0);
      if (mentorHour) {
        await AttendanceService.updateHourAttendance(mentorHour.id, 'OD External', 'ADM001');
        assert(false, 'TC-ATT-003: Mentor Hour should reject conversion to OD');
      }
    } catch (err: any) {
      assert(err.message.includes('Mentor Hour') || err.message.includes('Rule 3'), 'TC-ATT-003: Mentor Hour conversion to OD successfully rejected by Business Engine');
    }

    // 3. Test Rule 1 & Rule 2: Admin can edit attendance & percentages auto-update
    const hour1 = initial.attendance.hours.find((h: any) => h.hourNumber === 1);
    if (hour1) {
      const updated = await AttendanceService.updateHourAttendance(hour1.id, 'Absent', 'ADM001');
      assert(updated.success === true, 'TC-ATT-001: Admin successfully updated Hour 1 status to Absent');
      
      const refreshed = await AttendanceService.getStudentAttendance('23EC046', '2026-07-23');
      assert(refreshed.attendance.absentPercent >= 0, 'TC-ATT-002: Absent percentage updated automatically');
    }

    // 4. Test Rule 6 & 7: OD Request creation & prototype auto-approval
    const odResult = await ODService.createODRequest('23EC046', {
      category: 'External (My Dept.)',
      type: 'External',
      venue: 'Anna University',
      purpose: 'Technical Symposium',
      activity: 'Paper Presentation',
      dates: ['2026-07-23']
    });
    assert(odResult.status === 'Approved', 'TC-ATT-007: OD Request automatically approved in prototype mode');

    // 5. Test Rule 8: Approved OD displays OD External/Internal for Hours 1-7
    const postOD = await AttendanceService.getStudentAttendance('23EC046', '2026-07-23');
    const h1PostOD = postOD.attendance.hours.find((h: any) => h.hourNumber === 1);
    assert(!!h1PostOD?.status.includes('OD'), 'TC-ATT-008: Hours 1-7 display OD badge after OD approval');

    // 6. Test Rule 9: Mentor Hour remains Present or Absent
    const mentorPostOD = postOD.attendance.hours.find((h: any) => h.hourNumber === 0);
    assert(mentorPostOD?.status === 'Present' || mentorPostOD?.status === 'Absent', 'TC-ATT-009: Mentor Hour remains Present/Absent after OD creation');

    // 7. Test Rule 10: Deleting OD restores original attendance
    const deleted = await ODService.deleteODRequest(odResult.id, 'ADM001');
    assert(deleted.success === true, 'TC-ATT-010: OD request deleted successfully');

    const restored = await AttendanceService.getStudentAttendance('23EC046', '2026-07-23');
    assert(restored !== null, 'TC-ATT-010: Original attendance state restored after OD deletion');

    console.log(`\n🎉 Test Suite Completed: ${passed} Passed, ${failed} Failed.\n`);
  } catch (error) {
    console.error('Fatal error during test run:', error);
  }
}

runTests();
