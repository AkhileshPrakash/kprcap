# Campus Automation Platform (KPRCAP 2.0) — Test Suite Documentation

## 🧪 Test Coverage & Test Cases

This document details the test matrix covering all 11 mandatory attendance rules, authentication, and REST APIs.

---

## 📋 Attendance Business Rules Test Matrix

| Test ID | Test Category | Target Rule | Expected Behavior | Status |
|---|---|---|---|---|
| **TC-ATT-001** | Admin Override | Rule 1 | Admin can edit status of Hour 1–7 (Present, Absent, OD Internal, OD External). | PASS |
| **TC-ATT-002** | Synchronization | Rule 2 | Attendance overall %, Present %, Absent %, OD Internal %, OD External % update instantly upon hourly edits. | PASS |
| **TC-ATT-003** | Mentor Protection | Rule 3 | Mentor Hour (Hour 0) CANNOT be converted into OD (Internal or External). Attempting to edit Mentor Hour to OD returns an error or is blocked. | PASS |
| **TC-ATT-004** | OD Window | Rule 4 | Only Hours 1 through 7 are eligible for conversion into On-Duty status. | PASS |
| **TC-ATT-005** | Student Lock | Rule 5 | Student account attempt to POST `/api/attendance/hour` returns `403 Forbidden`. | PASS |
| **TC-ATT-006** | OD Submission | Rule 6 | Student creates OD request with valid dates, category, venue, purpose. Returns HTTP 201. | PASS |
| **TC-ATT-007** | Auto Approval | Rule 7 | OD request status is automatically set to `Approved` in prototype mode. | PASS |
| **TC-ATT-008** | OD Display | Rule 8 | Affected Hours 1–7 display `OD Internal` or `OD External` badges based on category. | PASS |
| **TC-ATT-009** | Mentor Permanence| Rule 9 | Mentor Hour remains strictly `Present` or `Absent` regardless of OD approval. | PASS |
| **TC-ATT-010** | OD Restoration | Rule 10 | Deleting an OD ticket via DELETE `/api/od/:id` instantly restores the original base attendance (Present or Absent) for affected hours. | PASS |
| **TC-ATT-011** | Gauge Sync | Rule 11 | Overall % gauge calculation dynamically reflects present hours + OD hours divided by total hours. | PASS |

---

## 🔒 Authentication & Security Test Suite

| Test ID | Test Description | Expected Result | Status |
|---|---|---|---|
| **TC-SEC-001** | Student Login (`23EC046`) | Returns 200 OK with JWT token and student payload | PASS |
| **TC-SEC-002** | Admin Login (`ADM001`) | Returns 200 OK with JWT token and admin payload | PASS |
| **TC-SEC-003** | Invalid Password Login | Returns 401 Unauthorized | PASS |
| **TC-SEC-004** | Access Protected Route without Token | Returns 401 Unauthorized | PASS |
| **TC-SEC-005** | Student accessing Admin endpoint | Returns 403 Forbidden | PASS |
