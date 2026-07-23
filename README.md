# KPRCAP 2.0 — Campus Automation Platform

> **Final Year Engineering Project — KPR Institute of Engineering and Technology**  
> Pixel-perfect recreation of the official Campus Automation Platform with a full-stack, enterprise-grade Node.js/Express + MySQL backend and React 19 + Vite frontend.

---

## 📌 Executive Overview

**Campus Automation Platform (KPRCAP 2.0)** is an automated academic governance & student attendance tracking platform developed for KPR Institute of Engineering and Technology. The system enforces strict institutional rules on hourly student attendance tracking, On-Duty (OD) request lifecycle, and administrator percentage/hour overrides.

---

## 🏛️ Business Rules & Governance Engine

1. **Hourly Attendance Tracking**: Attendance is recorded across 8 hourly blocks per day (Mentor Hour + Hours 1–7).
2. **Mentor Hour Exemption**: Mentor Hour is strictly locked to `Present` or `Absent`. It **NEVER** converts to On-Duty (OD).
3. **OD Application Window**: Only Hours 1 through 7 can be converted to On-Duty status.
4. **OD Types**: Approved OD requests display as `OD (internal)` or `OD (external)` instead of Present/Absent for affected hours.
5. **OD Restoration Logic**: Deleting an OD request instantly restores the pre-OD base attendance state for each hour.
6. **Automatic Percentage Synchronization**: Overall %, Present %, Absent %, OD Internal %, and OD External % update dynamically upon any hour status change or OD creation/deletion.
7. **Role-Based Access Control**:
   - **Students**: View real-time attendance, daily hour logs, subject performance, and submit OD requests.
   - **Admins/Faculty**: Override hourly attendance, adjust student overall percentage, approve/delete OD requests, manage subject catalog, and view system audit logs.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, TypeScript, TailwindCSS, Lucide Icons, Recharts, Zustand |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM, JWT, bcryptjs, Helmet, CORS |
| **Database** | MySQL / SQLite (Normalized schema with foreign key cascades & audit logging) |
| **Documentation** | Swagger / OpenAPI 3.0 |
| **Containerization** | Docker, Docker Compose |

---

## 📁 Repository Structure

```
cap/
├── backend/                  # Node.js + Express REST API Server
│   ├── prisma/               # Prisma Schema (MySQL & SQLite versions)
│   ├── src/
│   │   ├── config/           # Environment & App Configuration
│   │   ├── controllers/      # Route Controllers (Auth, Attendance, OD, Admin)
│   │   ├── database/         # Prisma Client & Database Seed Scripts
│   │   ├── middleware/       # Auth Middleware & Error Handlers
│   │   ├── routes/           # REST API Route Declarations
│   │   └── services/         # Attendance Engine & Core Business Logic
│   └── package.json
├── frontend/                 # React 19 + Vite Frontend Application
│   ├── src/
│   │   ├── components/       # Pixel-Perfect Components (Gauges, Header, Nav, Modals)
│   │   ├── pages/            # Page Views (Attendance, OD, Admin, Home, Profile)
│   │   ├── services/         # API Client Integration
│   │   └── types/            # TypeScript Interfaces & Models
│   └── package.json
├── database/                 # Normalized DDL SQL Schema Script
├── docker/                   # Dockerfile & Docker Compose Config
├── docs/                     # Swagger Docs, API Spec, Test Suites, Installation Guide
└── README.md                 # Project Overview & Architecture Guide
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x
- MySQL >= 8.0 (Optional; defaults to embedded Prisma SQLite DB for local zero-config runs)

### 1. Backend Setup & Run
```bash
cd backend
npm install
npx prisma generate
npm run prisma:seed   # Populates demo users, attendance logs & OD requests
npm run dev           # Runs server on http://localhost:5000
```

### 2. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev           # Runs Vite server on http://localhost:5173 (or port 3000)
```

---

## 🔑 Demo Access Credentials

| Role | Register Number | Password | Default View |
|---|---|---|---|
| **Student** | `23EC046` | `password123` | Student Dashboard & Hourly Attendance |
| **Admin / HOD** | `ADM001` | `password123` | Admin Governance Portal |

---

## 🐳 Docker Deployment

To launch the full platform in isolated containers with MySQL:

```bash
docker-compose -f docker/docker-compose.yml up --build -d
```

---

## 📝 License & Project Ownership

Developed for **KPR Institute of Engineering and Technology** Final Year Engineering Project presentation. All rights reserved.
