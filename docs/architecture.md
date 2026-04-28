# System Architecture

This document describes the architecture, design decisions, data models, and workflows of the Smart Healthcare Appointment & Patient Management System.

## 1. High-Level Architecture

The system follows a **3-tier architecture**:

```
┌──────────────────────────────────┐
│        PRESENTATION LAYER        │
│   React.js + Tailwind CSS        │
│   (Vite dev server / static)     │
│   Port: 5173                     │
└──────────────┬───────────────────┘
               │ HTTP/REST (JSON)
               │ JWT Bearer Token
┌──────────────▼───────────────────┐
│        APPLICATION LAYER         │
│   Node.js + Express.js           │
│   Port: 5000                     │
│                                  │
│  ┌─────────┐ ┌────────────────┐  │
│  │ Routes  │→│  Controllers   │  │
│  └─────────┘ └───────┬────────┘  │
│              ┌───────▼────────┐  │
│              │   Services     │  │
│              │ (business logic│  │
│              │  + Gemini API) │  │
│              └───────┬────────┘  │
│  ┌───────────────────▼────────┐  │
│  │      Middleware Stack      │  │
│  │ auth → roleCheck → validate│  │
│  └────────────────────────────┘  │
└──────────────┬───────────────────┘
               │ Mongoose ODM
┌──────────────▼───────────────────┐
│          DATA LAYER              │
│   MongoDB                        │
│   8 Collections                  │
│                                  │
│   ┌───────────┐ ┌────────────┐  │
│   │   Users   │ │  Patients  │  │
│   │  Doctors  │ │   Slots    │  │
│   │Appointments│ │  Records  │  │
│   │Departments│ │Notifications│  │
│   └───────────┘ └────────────┘  │
└──────────────────────────────────┘

External Services:
  ├── Gmail SMTP (Nodemailer) → Email notifications
  └── Google Gemini API → AI chatbot responses
```

## 2. Authentication & Authorization Flow

```
User Login
    │
    ▼
POST /api/auth/login { email, password }
    │
    ▼
Server verifies password (bcrypt.compare)
    │
    ▼
Server generates JWT { userId, role } signed with JWT_SECRET
    │
    ▼
Token returned to client → stored in localStorage
    │
    ▼
All subsequent requests include: Authorization: Bearer <token>
    │
    ▼
auth middleware: verifies JWT → attaches req.user
    │
    ▼
roleCheck middleware: verifies req.user.role ∈ allowed roles
    │
    ▼
Controller handles request
```

### Role-Based Access Control Matrix

| Resource | Patient | Doctor | Admin |
|----------|---------|--------|-------|
| Register/Login | Yes | Yes | Yes |
| Search Doctors | Yes | No | No |
| Book Appointment | Yes | No | No |
| View Own Appointments | Yes | Yes | No |
| View All Appointments | No | No | Yes |
| Accept/Reject Appointments | No | Yes | No |
| Create Medical Records | No | Yes | No |
| View Own Medical Records | Yes | No | No |
| View Patient Records | No | Yes | No |
| Manage Slots | No | Yes | No |
| Manage Doctors | No | No | Yes |
| Manage Departments | No | No | Yes |
| Analytics Dashboard | No | No | Yes |
| Upload Reports | Yes | No | No |
| Upload Prescriptions | No | Yes | No |
| AI Chatbot | Yes (patient context) | Yes (doctor context) | Yes (admin context) |

## 3. Database Schema Design

### Design Decision: Single User Model + Role-Specific Profiles

The system uses a **single `User` model** for authentication with separate **`Patient`** and **`Doctor`** profile models linked via a one-to-one reference. This avoids duplicating auth logic while allowing role-specific fields.

```
User (auth)
  │
  ├──→ Patient (1:1)  [for role='patient']
  │       │
  │       ├──→ Appointments (1:many)
  │       └──→ MedicalRecords (1:many)
  │
  └──→ Doctor (1:1)   [for role='doctor']
          │
          ├──→ Department (many:1)
          ├──→ Slots (1:many)
          ├──→ Appointments (1:many)
          └──→ MedicalRecords (1:many, as author)
```

### Entity Relationship Diagram

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│    User      │     │   Patient    │     │    Doctor     │
├─────────────┤     ├──────────────┤     ├──────────────┤
│ _id          │◄────│ user (ref)   │     │ user (ref)   │────►│ User │
│ name         │     │ dateOfBirth  │     │ specialization│
│ email        │     │ gender       │     │ department ──│────►│ Department │
│ password     │     │ bloodGroup   │     │ qualifications│
│ role         │     │ address{}    │     │ experience   │
│ phone        │     │ emergency{}  │     │ consultationFee│
│ avatar       │     │ allergies[]  │     │ availableDays[]│
│ isActive     │     │ chronic[]    │     │ slotDuration  │
└─────────────┘     └──────────────┘     │ isAvailable   │
                                          └──────────────┘
                                                 │
                    ┌──────────────┐              │
                    │    Slot      │              │
                    ├──────────────┤              │
                    │ doctor (ref) │──────────────┘
                    │ date         │
                    │ startTime    │
                    │ endTime      │
                    │ isBooked     │
                    │ isBlocked    │
                    └──────┬───────┘
                           │
┌──────────────┐    ┌──────▼───────┐    ┌──────────────┐
│ MedicalRecord│    │ Appointment  │    │  Department  │
├──────────────┤    ├──────────────┤    ├──────────────┤
│ patient (ref)│    │ patient (ref)│    │ name         │
│ doctor (ref) │    │ doctor (ref) │    │ description  │
│ appointment  │    │ slot (ref)   │    │ headDoctor   │
│ type (enum)  │    │ date         │    │ isActive     │
│ title        │    │ startTime    │    └──────────────┘
│ diagnosis    │    │ endTime      │
│ medications[]│    │ status (enum)│    ┌──────────────┐
│ attachments[]│    │ reason       │    │ Notification │
│ vitalSigns{} │    │ notes        │    ├──────────────┤
│ isConfidential│   │ queueNumber  │    │ recipient    │
└──────────────┘    │ cancelledBy  │    │ type (enum)  │
                    │ cancelReason │    │ title        │
                    │ rescheduledFrom│  │ message      │
                    └──────────────┘    │ emailSent    │
                                        │ isRead       │
                                        └──────────────┘
```

### Key Indexes

| Collection | Index | Purpose |
|------------|-------|---------|
| User | `{ email: 1 }` unique | Fast login lookup |
| User | `{ name: 'text' }` | Text search for doctor names |
| Slot | `{ doctor: 1, date: 1, startTime: 1 }` unique | Prevent duplicate slots |
| Appointment | `{ doctor: 1, date: 1 }` | Doctor schedule queries |
| Appointment | `{ patient: 1, date: 1 }` | Patient appointment queries |
| MedicalRecord | `{ patient: 1, createdAt: -1 }` | Patient record history |
| Notification | `{ recipient: 1, isRead: 1, createdAt: -1 }` | Notification feed |

## 4. Appointment Booking Workflow

This is the most complex workflow in the system, involving atomic operations to prevent double-booking:

```
Patient selects doctor → picks date → sees available slots
    │
    ▼
POST /api/appointments { slotId, reason }
    │
    ▼
Backend: findOneAndUpdate(
    { _id: slotId, isBooked: false, isBlocked: false },
    { isBooked: true }
)
    │
    ├── Returns null → Slot already taken → 400 error
    │
    └── Returns slot → Slot claimed atomically
            │
            ▼
        Create Appointment document
        Calculate queueNumber (count of day's appointments + 1)
            │
            ▼
        Trigger async notifications (non-blocking):
          ├── Email to patient (confirmation)
          └── Email to doctor (new request)
            │
            ▼
        Return appointment to frontend
```

### Appointment Status Flow

```
          ┌──────────┐
          │ PENDING  │ (patient books)
          └────┬─────┘
               │
       ┌───────┼────────┐
       ▼       │        ▼
┌──────────┐   │  ┌──────────┐
│ CONFIRMED│   │  │ REJECTED │ (doctor rejects → slot freed)
└────┬─────┘   │  └──────────┘
     │         │
     ▼         ▼
┌──────────┐  ┌──────────────┐
│ COMPLETED│  │  CANCELLED   │ (by patient/doctor/admin → slot freed)
└──────────┘  └──────────────┘
                    │
                    ▼
              ┌──────────────┐
              │ RESCHEDULED  │ (old appt marked, new appt created)
              └──────────────┘
```

### Design Decision: Pre-Generated Slots

Slots are **explicitly created** rather than computed from gaps. A doctor generates slots for a date range, creating one Slot document per time window. Benefits:

- **Atomic booking**: `findOneAndUpdate({ isBooked: false })` prevents race conditions on concurrent bookings
- **Visible inventory**: Doctor's availability is queryable even before any appointments exist
- **Simple blocking**: Doctor can block specific slots without complex logic

## 5. AI Chatbot Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend                              │
│  ChatWidget.jsx                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │ messages[] (local state)                         │    │
│  │ POST /api/chatbot/message                        │    │
│  │   { message, conversationHistory (last 10) }     │    │
│  └──────────────────────┬──────────────────────────┘    │
└─────────────────────────┼───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│                    Backend                               │
│  chatbotService.js                                       │
│                                                          │
│  1. Identify user role from req.user                     │
│                                                          │
│  2. Fetch role-specific context from MongoDB:            │
│     ┌──────────────────────────────────────────┐        │
│     │ Patient → profile, appointments, records, │        │
│     │           departments, available doctors   │        │
│     │                                            │        │
│     │ Doctor  → profile, today's schedule,       │        │
│     │           appointment stats, critical pts  │        │
│     │                                            │        │
│     │ Admin   → hospital stats, dept utilization,│        │
│     │           trends, doctor workload          │        │
│     └──────────────────────────────────────────┘        │
│                                                          │
│  3. Build system prompt with embedded context data       │
│                                                          │
│  4. Send to Gemini API:                                  │
│     { systemInstruction, contents (history + message) }  │
│                                                          │
│  5. Return AI response                                   │
└──────────────────────┬──────────────────────────────────┘
                       │
         ┌─────────────▼─────────────┐
         │   Google Gemini 2.5 Flash │
         │   (external API)          │
         └───────────────────────────┘
```

### Role Isolation

Each role's system prompt ONLY includes data relevant to that role:
- Patient prompts never contain other patients' data or admin statistics
- Doctor prompts never contain admin-level hospital data or other doctors' schedules
- Admin prompts contain aggregate statistics only, never individual patient medical records

### Context Data Limits

To control Gemini API token usage:
- Medical records: last 10 per patient
- Appointments: last 10 or last 30 days
- Conversation history: last 10 messages
- Doctor workload: last 7 days

## 6. Notification System

```
Triggering Event (e.g., appointment booked)
    │
    ▼
Create Notification document in MongoDB
    │ (synchronous — always saved)
    │
    ▼
Fire email send asynchronously (non-blocking)
    │
    ├── Success → update notification.emailSent = true
    │
    └── Failure → log error, notification.emailSent remains false
                  (can be retried or viewed by admin)
```

Emails are sent **asynchronously** (`.catch(console.error)`) so slow SMTP connections don't block API responses.

## 7. File Upload Architecture

```
Client uploads file via multipart/form-data
    │
    ▼
Multer middleware:
  ├── fileFilter: accepts only PDF, JPG, PNG
  ├── limits: max 5MB
  └── storage: local disk
        ├── uploads/reports/       (patient lab reports)
        ├── uploads/prescriptions/ (doctor prescriptions)
        └── uploads/avatars/       (profile pictures)
    │
    ▼
File path saved in database (MedicalRecord.attachments or User.avatar)
    │
    ▼
Files served via: express.static('/uploads')
```

## 8. Frontend Architecture

### State Management

The application uses **React Context API** (not Redux) for two global concerns:

- **AuthContext**: user object, JWT token, login/logout functions, loading state
- **Toast notifications**: via react-hot-toast (configured in main.jsx)

All page-level data is fetched locally via `useEffect` + `axios`. No global data cache.

### Routing Structure

```
MainLayout (Navbar + ChatWidget)
├── / (Home - public)
├── /login (public)
├── /register (public)
│
├── ProtectedRoute (any authenticated user)
│   └── /notifications
│
├── ProtectedRoute (role: patient)
│   └── DashboardLayout (Sidebar)
│       ├── /patient/dashboard
│       ├── /patient/find-doctors
│       ├── /patient/book/:doctorId
│       ├── /patient/appointments
│       ├── /patient/records
│       ├── /patient/upload
│       └── /patient/profile
│
├── ProtectedRoute (role: doctor)
│   └── DashboardLayout (Sidebar)
│       ├── /doctor/dashboard
│       ├── /doctor/schedule
│       ├── /doctor/appointments
│       ├── /doctor/slots
│       ├── /doctor/patients/:patientId
│       ├── /doctor/diagnosis/:appointmentId
│       └── /doctor/profile
│
└── ProtectedRoute (role: admin)
    └── DashboardLayout (Sidebar)
        ├── /admin/dashboard
        ├── /admin/doctors
        ├── /admin/patients
        ├── /admin/departments
        ├── /admin/appointments
        └── /admin/reports
```

### API Communication

```
Frontend Component
    │
    ▼
api/axios.js (Axios instance)
    ├── baseURL: VITE_API_URL or /api
    ├── Request interceptor: attaches Bearer token from localStorage
    └── Response interceptor: on 401 → clear auth → redirect to /login
    │
    ▼
Vite proxy (dev mode): /api → http://localhost:5000
```

## 9. API Response Format

All endpoints use a consistent response shape:

**Success:**
```json
{
  "success": true,
  "message": "Description of what happened",
  "data": { }
}
```

**Error:**
```json
{
  "success": false,
  "error": "What went wrong",
  "details": ["Validation error 1", "Validation error 2"]
}
```

This enables uniform frontend error handling — check `res.data.success` and display `res.data.error` or `res.data.message`.

## 10. Security Considerations

| Concern | Implementation |
|---------|---------------|
| Password storage | bcrypt with 12 salt rounds |
| Authentication | JWT tokens with configurable expiry |
| Authorization | Middleware-based role checking on every protected route |
| Input validation | express-validator on auth routes, Mongoose schema validation |
| File uploads | MIME type filtering (PDF/JPG/PNG only), 5MB size limit |
| CORS | Restricted to CLIENT_URL origin |
| API keys | Server-side only (Gemini key never exposed to frontend) |
| Error handling | Centralized error handler strips internal details |
| Account control | Admin can deactivate patient/doctor accounts (blocks login) |

## 11. Scalability Considerations

The current architecture is designed for a single-server deployment. For production scaling:

| Area | Current | Production Recommendation |
|------|---------|--------------------------|
| Database | Local MongoDB | MongoDB Atlas (managed, replicated) |
| File storage | Local disk (uploads/) | AWS S3 or Cloudinary |
| Email | Nodemailer + Gmail | SendGrid or AWS SES |
| Session | Stateless JWT | Same (stateless scales horizontally) |
| API | Single Express process | PM2 cluster mode or containerized |
| Frontend | Vite dev server | Static deploy (Vercel, Netlify, S3+CloudFront) |
| Chatbot | Direct Gemini calls | Add response caching + rate limiting |
