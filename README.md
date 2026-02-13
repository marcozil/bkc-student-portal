# BKC Student Portal

Full-stack BKC student portal with:
- Real backend (`Express`)
- Real database (`SQLite`)
- Roles (`student`, `teacher`, `admin`)
- Assignment creation/submission
- Attendance recording/tracking

## Setup

```powershell
cd C:\Users\USER\student-portal
npm.cmd install
npm.cmd start
```

App runs at `http://localhost:5500`.

## 24/7 Deployment (Always On)

`localhost` and ngrok are temporary. For continuous uptime, deploy to a cloud service.

### Recommended: Render (stable public URL)

Files included for deployment:
- `Dockerfile`
- `render.yaml`
- `.env.example`

Steps:
1. Push `student-portal` to GitHub.
2. In Render, create a new **Blueprint** and select the repo.
3. Render will use `render.yaml` to create a free web service (`bkc-student-portal`).
4. After deploy, open your Render URL and share it.

Notes:
- `JWT_SECRET` is generated automatically by `render.yaml`.
- Free plan sleeps when idle, so first request may be slow.
- Free plan storage is ephemeral: uploaded files and SQLite data can reset on redeploy/restart.
- Use paid plan + persistent disk for true always-on behavior and durable data.

### Health Check

- `GET /healthz` returns service status for monitoring.

Students can also self-register from the login page using the **Create Student Account** form.
Student registration requires:
- Level: `Certificate` or `Diploma`
- Course selection from the approved list (CNA, ICT, Automotive Engineering, Motorcycle Engineering, Hospitality and Management, Packages, Coding, Graphics, Computer Repair & Phone Repair, Driving Short Course, Cosmetology, Business and Management, Electrical Engineering, Social Work, Accounting)

## Seeded Accounts

- `admin@school.edu` / `Admin123!`
- `teacher@school.edu` / `Teacher123!`
- `student@school.edu` / `Student123!`
- `student2@school.edu` / `Student123!`

## Features by Role

- `student`
  - View enrolled courses
  - View assignments
  - View posted exams for enrolled courses
  - View only own exam results
  - Submit/re-submit assignments with text and optional photo upload
  - View grades
  - View total school fees, payments, and balance
  - Submit payment proof (message + image) for admin review
  - View own attendance

- `teacher`
  - View own courses
  - Post exams for own courses
  - Publish exam results per student (private to each student)
  - Create assignments for own courses
  - Review assignment submissions for own courses
  - Grade submissions for own courses
  - Record attendance for enrolled students in own courses

- `admin`
  - View all courses
  - Create assignments
  - Review submissions
  - Grade submissions
  - Record attendance
  - Record fee charges and payments
  - Review student payment proofs and approve/reject
  - View fee balances and ledgers for all students
  - Edit student course/level

Frontend now includes:
- Teacher/admin grading form
- Grades table panel for all roles (role-filtered data)
- Admin management panel (create users, create courses, enroll students)

## Admin Endpoints

- `GET /api/admin/users?role=student|teacher|admin` (`admin`)
- `POST /api/admin/users` (`admin`)
  - Body: `{ "name": "...", "email": "...", "password": "...", "role": "student|teacher|admin" }`
- `PUT /api/admin/users/:userId/student-profile` (`admin`)
  - Body: `{ "courseName": "ICT", "studyLevel": "Diploma" }`
- `POST /api/admin/courses` (`admin`)
  - Body: `{ "name": "...", "teacherId": 2 }`
- `POST /api/admin/enrollments` (`admin`)
  - Body: `{ "studentId": 3, "courseId": 1 }`
- `POST /api/admin/fees/charges` (`admin`)
  - Body: `{ "studentId": 3, "amount": 1200, "description": "Tuition Term 1" }`
- `GET /api/admin/fees/overview` (`admin`)
- `GET /api/admin/fees/:studentId` (`admin`)

## Fees Endpoints

- `GET /api/fees/me` (`student`)
- `GET /api/fees/proofs/me` (`student`)
- `POST /api/fees/proofs` (`student`, multipart/form-data)
  - Fields: `message`, `claimedAmount` (optional), `proofImage` (required image)
- `POST /api/fees/payments` (`admin`)
  - Body: `{ "studentId": 3, "amount": 300, "description": "Bank payment" }`
- `GET /api/admin/fees/proofs` (`admin`)
- `POST /api/admin/fees/proofs/:proofId/review` (`admin`)
  - Body: `{ "status": "approved|rejected", "amount": 300, "adminNote": "..." }`
- `GET /api/fees/receipts/:receiptId/pdf` (`student`, `admin`)
  - Download fee receipt PDF

## Photo Submission

- Student submissions support multipart upload with optional `photos` image files (up to 6, max 5MB each).
- Endpoint: `POST /api/assignments/:assignmentId/submissions`
  - Form fields:
    - `content` (optional if photo is provided)
    - `photos` (optional repeated image field)

## Grading Endpoints

- `POST /api/submissions/:submissionId/grade` (`teacher`, `admin`)
  - Body: `{ "gradeValue": 92, "feedback": "Good structure and tests." }`
  - Creates/updates grade for a submission

- `GET /api/grades` (`student`, `teacher`, `admin`)
  - `student`: own grades
  - `teacher`: grades for courses they teach
  - `admin`: all grades

- `GET /api/assignments/:assignmentId/grades` (`student`, `teacher`, `admin`)
  - `student`: own grade for that assignment
  - `teacher`/`admin`: all grades for that assignment (if authorized)

## Exam Endpoints

- `GET /api/exams` (`student`, `teacher`, `admin`)
  - `student`: exams for enrolled courses
  - `teacher`: exams for taught courses
  - `admin`: all exams
- `POST /api/exams` (`teacher`, `admin`)
  - Body: `{ "courseId": 1, "title": "Midterm", "description": "...", "examDate": "2026-03-10" }`
- `GET /api/exam-results/me` (`student`)
- `GET /api/exam-results/me/pdf` (`student`)
  - Download printable result slip PDF
- `POST /api/exams/:examId/results` (`teacher`, `admin`)
  - Body: `{ "studentId": 3, "score": 84, "remarks": "..." }`

## Backend Files

- `server.js` API + DB init + seed logic
- `data/portal.db` SQLite DB (created at runtime)
