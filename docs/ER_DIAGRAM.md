# Campus Automation Platform (KPRCAP 2.0) — ER Diagram & Database Schema

## 📊 Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    ROLE ||--o{ USER : "assigned to"
    USER ||--o| STUDENT : "has student profile"
    USER ||--o| ADMIN : "has admin profile"
    USER ||--o| PROFILE_PHOTO : "has photo"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ AUDIT_LOG : "triggers"

    STUDENT ||--o{ ATTENDANCE : "has records"
    STUDENT ||--o{ OD_REQUEST : "submits"

    ATTENDANCE ||--o{ ATTENDANCE_HOUR : "contains 8 hours"
    SUBJECT ||--o{ ATTENDANCE_HOUR : "linked to"
    OD_REQUEST ||--o{ ATTENDANCE_HOUR : "overrides hours 1-7"

    ROLE {
        string id PK
        string name UK
        string description
    }

    USER {
        string id PK
        string registerNumber UK
        string name
        string email UK
        string password
        string roleId FK
        string department
        string gender
    }

    STUDENT {
        string id PK
        string userId FK
        string batch
        string academicYear
        string semester
        string section
        string mentorName
    }

    ADMIN {
        string id PK
        string userId FK
        string designation
    }

    ATTENDANCE {
        string id PK
        string studentId FK
        string date
        float overallPercent
        float presentPercent
        float absentPercent
        float odInternalPct
        float odExternalPct
    }

    ATTENDANCE_HOUR {
        string id PK
        string attendanceId FK
        int hourNumber
        string hourLabel
        string subjectCode
        string facultyName
        string status
        string baseStatus
        string odRequestId FK
    }

    OD_REQUEST {
        string id PK
        int ticketNumber UK
        string studentId FK
        string status
        string category
        string type
        string venue
        string purpose
        string activity
        string datesJson
    }
```
