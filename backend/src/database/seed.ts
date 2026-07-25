import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing transactional data for idempotent seeding
  await prisma.attendanceHour.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.oDRequest.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.subject.deleteMany({});

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN', description: 'Administrator with full access' },
  });

  const studentRole = await prisma.role.upsert({
    where: { name: 'STUDENT' },
    update: {},
    create: { name: 'STUDENT', description: 'Student role with view and OD request access' },
  });

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 2. Users
  // Admin User
  const adminUser = await prisma.user.upsert({
    where: { registerNumber: 'ADM001' },
    update: {},
    create: {
      registerNumber: 'ADM001',
      name: 'Dr. Head of Department',
      email: 'admin@kpriet.ac.in',
      password: hashedPassword,
      roleId: adminRole.id,
      department: 'ECE',
      gender: 'M',
    },
  });

  await prisma.admin.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: { userId: adminUser.id, designation: 'Head of ECE Department' },
  });

  // Student 1: 23EC009 AKHILESH P P
  const studentUser1 = await prisma.user.upsert({
    where: { registerNumber: '23EC009' },
    update: {},
    create: {
      registerNumber: '23EC009',
      name: 'AKHILESH P P',
      email: '23ec009@kpriet.ac.in',
      password: hashedPassword,
      roleId: studentRole.id,
      department: 'ECE',
      gender: 'M',
    },
  });

  const student1 = await prisma.student.upsert({
    where: { userId: studentUser1.id },
    update: {},
    create: {
      userId: studentUser1.id,
      batch: '2023-2027',
      academicYear: '2026-27',
      semester: 'Odd',
      section: 'A',
      mentorName: 'EC100 PRASAD J',
    },
  });

  // Student 2: 23EC046 JAWAHAR K R
  const studentUser2 = await prisma.user.upsert({
    where: { registerNumber: '23EC046' },
    update: {},
    create: {
      registerNumber: '23EC046',
      name: 'JAWAHAR K R',
      email: '23ec046@kpriet.ac.in',
      password: hashedPassword,
      roleId: studentRole.id,
      department: 'ECE',
      gender: 'M',
    },
  });

  const student2 = await prisma.student.upsert({
    where: { userId: studentUser2.id },
    update: {},
    create: {
      userId: studentUser2.id,
      batch: '2023-2027',
      academicYear: '2026-27',
      semester: 'Odd',
      section: 'A',
      mentorName: 'EC100 PRASAD J',
    },
  });

  // Profile Photos
  await prisma.profilePhoto.upsert({
    where: { userId: studentUser1.id },
    update: {},
    create: {
      userId: studentUser1.id,
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  await prisma.profilePhoto.upsert({
    where: { userId: studentUser2.id },
    update: {},
    create: {
      userId: studentUser2.id,
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    },
  });

  // 3. Subjects
  const sub1 = await prisma.subject.upsert({
    where: { code: 'U21CYX06' },
    update: {},
    create: {
      code: 'U21CYX06',
      title: 'Chemistry for Electronic Engineers',
      facultyCode: 'EC088',
      facultyName: 'DR. SWAMINATHAN K',
      totalHours: 10,
      presentHours: 0,
      absentHours: 0,
      odInternalHours: 0,
      odExternalHours: 10,
    },
  });

  const sub2 = await prisma.subject.upsert({
    where: { code: 'U21EC701' },
    update: {},
    create: {
      code: 'U21EC701',
      title: 'Wireless Communication',
      facultyCode: 'EC077',
      facultyName: 'DR. RAMESH KUMAR',
      totalHours: 16,
      presentHours: 0,
      absentHours: 0,
      odInternalHours: 0,
      odExternalHours: 16,
    },
  });

  const sub3 = await prisma.subject.upsert({
    where: { code: 'U21EC702' },
    update: {},
    create: {
      code: 'U21EC702',
      title: 'Optical Communication',
      facultyCode: 'EC051',
      facultyName: 'SEETHALAKSHMI V',
      totalHours: 17,
      presentHours: 0,
      absentHours: 0,
      odInternalHours: 0,
      odExternalHours: 17,
    },
  });

  const sub4 = await prisma.subject.upsert({
    where: { code: 'U21EC704' },
    update: {},
    create: {
      code: 'U21EC704',
      title: 'Embedded Systems',
      facultyCode: 'EC081',
      facultyName: 'MURALIDHARAN J',
      totalHours: 6,
      presentHours: 1,
      absentHours: 0,
      odInternalHours: 0,
      odExternalHours: 5,
    },
  });

  // 4. OD Requests
  const od1 = await prisma.oDRequest.create({
    data: {
      studentId: student2.id,
      ticketNumber: 3947,
      status: 'Approved',
      academicYear: '2026-27',
      semester: 'Odd',
      category: 'SSJLTC - Sankara Homes, Plot No. 6, 1st Cross Cut Road, Anna Nagar, Karur, Tamil Nadu - 639002.',
      type: 'External',
      venue: 'Sankara Homes, Karur',
      purpose: 'Compititive exam training',
      activity: 'Japanese training',
      datesJson: JSON.stringify(['30-07-2026', '31-07-2026', '01-08-2026', '03-08-2026', '04-08-2026', '05-08-2026']),
      totalAvailedInt: 0,
      totalAvailedExt: 42,
    },
  });

  const od2 = await prisma.oDRequest.create({
    data: {
      studentId: student2.id,
      ticketNumber: 3944,
      status: 'Approved',
      academicYear: '2026-27',
      semester: 'Odd',
      category: 'SSJLTC - Sankara Homes, Plot No. 6, 1st Cross Cut Road, Anna Nagar, Karur, Tamil Nadu - 639002.',
      type: 'External',
      venue: 'Sankara Homes, Karur',
      purpose: 'Compititive exam training',
      activity: 'Japanese training',
      datesJson: JSON.stringify(['22-07-2026', '23-07-2026', '24-07-2026', '27-07-2026', '28-07-2026', '29-07-2026']),
      totalAvailedInt: 0,
      totalAvailedExt: 42,
    },
  });

  const od3 = await prisma.oDRequest.create({
    data: {
      studentId: student2.id,
      ticketNumber: 722,
      status: 'Approved',
      academicYear: '2026-27',
      semester: 'Odd',
      category: 'SSJLTC - Sankara Homes, Plot No. 6, 1st Cross Cut Road, Anna Nagar, Karur, Tamil Nadu - 639002.',
      type: 'External',
      venue: 'Sankara Homes, Karur',
      purpose: 'Compititive exam training',
      activity: 'Japanese training',
      datesJson: JSON.stringify(['15-07-2026', '16-07-2026', '17-07-2026', '18-07-2026', '20-07-2026', '21-07-2026']),
      totalAvailedInt: 0,
      totalAvailedExt: 0,
    },
  });

  // 5. Attendance & Hourly Records for 23/07/2026 and 21/07/2026
  // Attendance for student2 (JAWAHAR K R) on 23/07/2026
  const attToday = await prisma.attendance.create({
    data: {
      studentId: student2.id,
      date: '2026-07-23',
      academicYear: '2026-27',
      semester: 'Odd',
      overallPercent: 100.0,
      presentPercent: 2.04,
      absentPercent: 0.0,
      odInternalPct: 0.0,
      odExternalPct: 97.96,
      hours: {
        create: [
          {
            hourNumber: 0,
            hourLabel: 'Mentor Hour',
            subjectCode: 'NA',
            facultyName: 'EC100 PRASAD J',
            lesson: 'NA',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 1,
            hourLabel: 'Hour 1',
            subjectId: sub3.id,
            subjectCode: 'U21EC702',
            facultyName: 'EC051 SEETHALAKSHMI V',
            lesson: 'Modulation of a LED',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
          {
            hourNumber: 2,
            hourLabel: 'Hour 2',
            subjectId: sub2.id,
            subjectCode: 'NA',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'NA',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
          {
            hourNumber: 3,
            hourLabel: 'Hour 3',
            subjectId: sub2.id,
            subjectCode: 'NA',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'NA',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
          {
            hourNumber: 4,
            hourLabel: 'Hour 4',
            subjectId: sub4.id,
            subjectCode: 'NA',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'NA',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
          {
            hourNumber: 5,
            hourLabel: 'Hour 5',
            subjectId: sub4.id,
            subjectCode: 'NA',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'NA',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
          {
            hourNumber: 6,
            hourLabel: 'Hour 6',
            subjectId: sub1.id,
            subjectCode: 'NA',
            facultyName: 'EC088 DR. SWAMINATHAN K',
            lesson: 'NA',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
          {
            hourNumber: 7,
            hourLabel: 'Hour 7',
            subjectId: sub1.id,
            subjectCode: 'NA',
            facultyName: 'EC088 DR. SWAMINATHAN K',
            lesson: 'NA',
            status: 'OD (external)',
            baseStatus: 'Present',
            odRequestId: od2.id,
          },
        ],
      },
    },
  });

  // Also seed attendance for student 1 (AKHILESH P P)
  await prisma.attendance.create({
    data: {
      studentId: student1.id,
      date: '2026-07-23',
      academicYear: '2026-27',
      semester: 'Odd',
      overallPercent: 96.5,
      presentPercent: 80.0,
      absentPercent: 3.5,
      odInternalPct: 0.0,
      odExternalPct: 16.5,
      hours: {
        create: [
          {
            hourNumber: 0,
            hourLabel: 'Mentor Hour',
            subjectCode: 'NA',
            facultyName: 'EC100 PRASAD J',
            lesson: 'NA',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 1,
            hourLabel: 'Hour 1',
            subjectId: sub3.id,
            subjectCode: 'U21EC702',
            facultyName: 'EC051 SEETHALAKSHMI V',
            lesson: 'Modulation of a LED',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 2,
            hourLabel: 'Hour 2',
            subjectId: sub2.id,
            subjectCode: 'U21EC701',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'Antenna Arrays',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 3,
            hourLabel: 'Hour 3',
            subjectId: sub2.id,
            subjectCode: 'U21EC701',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'Antenna Arrays',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 4,
            hourLabel: 'Hour 4',
            subjectId: sub4.id,
            subjectCode: 'U21EC704',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'ARM Microcontroller Architecture',
            status: 'Absent',
            baseStatus: 'Absent',
          },
          {
            hourNumber: 5,
            hourLabel: 'Hour 5',
            subjectId: sub4.id,
            subjectCode: 'U21EC704',
            facultyName: 'EC081 MURALIDHARAN J',
            lesson: 'ARM Timers',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 6,
            hourLabel: 'Hour 6',
            subjectId: sub1.id,
            subjectCode: 'U21CYX06',
            facultyName: 'EC088 DR. SWAMINATHAN K',
            lesson: 'Semiconductor Chemistry',
            status: 'Present',
            baseStatus: 'Present',
          },
          {
            hourNumber: 7,
            hourLabel: 'Hour 7',
            subjectId: sub1.id,
            subjectCode: 'U21CYX06',
            facultyName: 'EC088 DR. SWAMINATHAN K',
            lesson: 'Nanomaterials',
            status: 'Present',
            baseStatus: 'Present',
          },
        ],
      },
    },
  });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
