# Campus Automation Platform (KPRCAP 2.0) — API Documentation

> **Base URL**: `http://localhost:5000/api`  
> **Content-Type**: `application/json`  
> **Authentication**: `Bearer <JWT_TOKEN>`

---

## 🔑 Authentication Endpoints

### `POST /api/auth/login`
Authenticates a user (Student or Admin) and returns a JWT token.

**Request Body**:
```json
{
  "registerNumber": "23EC046",
  "password": "password123"
}
```

**Response (200 OK)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr-student-23ec046",
    "registerNumber": "23EC046",
    "name": "KAVIN P",
    "email": "kavin.p@kpriet.ac.in",
    "role": "STUDENT",
    "department": "ECE",
    "gender": "M",
    "photoUrl": "..."
  }
}
```

### `GET /api/auth/profile`
Returns current authenticated user details.

---

## 📅 Attendance Endpoints

### `GET /api/attendance?studentId={registerNumber}&date={YYYY-MM-DD}`
Fetches student attendance record for a specific date, overall gauges, subject progress, and daily hour breakdown.

**Response (200 OK)**:
```json
{
  "attendance": {
    "id": "att-2026-07-23",
    "date": "2026-07-23",
    "overallPercent": 100.0,
    "presentPercent": 2.04,
    "absentPercent": 0.0,
    "odInternalPct": 0.0,
    "odExternalPct": 97.96,
    "hours": [
      {
        "id": "h0",
        "hourNumber": 0,
        "hourLabel": "Mentor Hour",
        "subjectCode": "EC100",
        "facultyName": "PRASAD J",
        "lesson": "Mentor Interaction",
        "status": "Present"
      },
      ...
    ]
  },
  "subjects": [...]
}
```

### `POST /api/attendance/hour` *(Admin Only)*
Updates a specific hour's status. Enforces Rule 3 (Mentor Hour cannot become OD).

**Request Body**:
```json
{
  "hourId": "h1",
  "status": "Absent"
}
```

---

## 📄 On-Duty (OD) Endpoints

### `GET /api/od?studentId={registerNumber}`
Retrieves all OD requests for a student with ticket numbers and dates.

### `POST /api/od`
Creates a new OD request and automatically applies OD statuses to Hours 1–7.

**Request Body**:
```json
{
  "registerNumber": "23EC046",
  "category": "External (My Dept.)",
  "type": "External",
  "venue": "IIT Madras",
  "purpose": "National Robotics Championship",
  "activity": "Paper Presentation & Robot Race",
  "dates": ["2026-07-23"]
}
```

### `DELETE /api/od/:id`
Deletes an OD request and restores the original base attendance (Present/Absent) for each affected hour (Rule 10).

---

## 🛡️ Admin Endpoints

### `GET /api/admin/stats`
Fetches dashboard summary stats: total students, average attendance %, today's attendance count, active OD count.

### `GET /api/admin/students`
Lists all registered students with batch, section, and attendance percentage.
