# Smart Healthcare Appointment & Patient Management System

A cloud-based full-stack web application that allows **patients**, **doctors**, and **hospital administrators** to manage appointments, patient records, and hospital workflows digitally. It replaces manual scheduling, paper records, and phone-based bookings with a centralized digital platform.

## Main Goals

- Reduce patient waiting time with real-time slot booking
- Digitize patient medical records (EHR)
- Improve doctor-patient communication
- Provide AI-powered health assistance via Gemini chatbot
- Improve hospital operational efficiency with analytics

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js (Vite), Tailwind CSS, React Router, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Authentication | JWT + bcrypt, Role-based access control |
| Email | Nodemailer with Gmail SMTP |
| AI Chatbot | Google Gemini 2.5 Flash API |
| File Upload | Multer (local storage) |

## Features at a Glance

### Patient Module
- Register/login and manage profile (allergies, blood group, emergency contact)
- Search doctors by specialty, department, or name
- Book, cancel, and reschedule appointments with real-time slot availability
- View appointment history with queue numbers
- Access digital health records (diagnoses, prescriptions, lab reports)
- Upload medical reports (PDF/images)
- AI chatbot for symptom analysis, prescription explanations, and doctor recommendations

### Doctor Module
- View daily appointment schedule
- Accept or reject appointment requests
- Access patient medical history during consultations
- Add diagnosis notes, prescriptions, and vital signs
- Generate and manage consultation time slots
- AI chatbot for patient load summary, critical patient alerts, and stats

### Admin Module
- Add/remove doctors with full profile setup
- Manage hospital departments
- Monitor all appointments across the system
- Analytics dashboard with charts (appointments by department, daily trends)
- Generate filtered reports by date range and department
- Manage patient accounts (activate/deactivate)
- AI chatbot for hospital reports, workload distribution, and trend analysis

### AI Chatbot (Gemini-Powered)
- Role-aware: fetches real data from the database based on who is logged in
- **Patient mode**: symptom checker, prescription analysis, doctor finder
- **Doctor mode**: schedule summary, critical patient flags, appointment stats
- **Admin mode**: hospital analytics, department utilization, workload insights
- Floating widget available on all pages when authenticated

### Notification System
- Email notifications via Gmail for appointment confirmations, cancellations, acceptances, and rejections
- In-app notification bell with unread count
- Mark individual or all notifications as read

### Security
- JWT token-based authentication
- Role-based access control (patient/doctor/admin)
- Password hashing with bcrypt (12 rounds)
- Middleware-protected API routes

## Project Structure

```
smart-healthcare-appointment-and-patient-management-system/
├── backend/                 # Express.js API server
│   ├── config/              # DB, email, multer, Gemini configs
│   ├── controllers/         # Route handlers (9 controllers)
│   ├── middleware/           # Auth, role check, validation, error handler
│   ├── models/              # Mongoose schemas (8 models)
│   ├── routes/              # API route definitions (9 route files)
│   ├── services/            # Business logic (email, slots, analytics, chatbot)
│   ├── utils/               # Helpers (API response, token, constants)
│   ├── uploads/             # File storage (reports, prescriptions, avatars)
│   ├── seed/                # Admin seed script
│   └── server.js            # Express app entry point
├── frontend/                # React (Vite) client
│   └── src/
│       ├── api/             # Axios instance with interceptors
│       ├── context/         # AuthContext (global auth state)
│       ├── hooks/           # Custom hooks (useAuth)
│       ├── layouts/         # MainLayout, DashboardLayout
│       ├── components/      # Reusable UI (Navbar, Sidebar, Modal, ChatWidget)
│       └── pages/           # Route pages organized by role
│           ├── patient/     # 7 patient pages
│           ├── doctor/      # 7 doctor pages
│           └── admin/       # 6 admin pages
├── docs/                    # Documentation
│   ├── installation.md      # Setup and installation guide
│   └── architecture.md      # System architecture details
└── README.md                # This file
```

## Quick Start

```bash
# 1. Clone and install
cd backend && npm install
cd ../frontend && npm install

# 2. Configure environment
# Edit backend/.env with your MongoDB URI, Gmail credentials, and Gemini API key

# 3. Seed admin account
cd backend && npm run seed
# Admin login: admin@healthcare.com / admin123

# 4. Start both servers
cd backend && npm start          # API on http://localhost:5000
cd frontend && npm run dev       # UI on http://localhost:5173
```

See [docs/installation.md](docs/installation.md) for detailed setup instructions.

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@healthcare.com | admin123 |

Doctors are created by the admin. Patients register themselves.

## API Endpoints Overview

| Base Route | Description | Auth |
|------------|-------------|------|
| `/api/auth` | Register, login, profile, password change | Public / Auth |
| `/api/patients` | Patient profile, doctor search, appointments, records | Patient |
| `/api/doctors` | Doctor profile, schedule, slots, patient records | Doctor |
| `/api/appointments` | Book, cancel, reschedule, accept, reject, complete | Auth |
| `/api/admin` | Doctor/patient CRUD, analytics, reports | Admin |
| `/api/departments` | Department CRUD | Public (read) / Admin (write) |
| `/api/notifications` | List, mark read | Auth |
| `/api/upload` | File uploads (reports, prescriptions, avatars) | Auth |
| `/api/chatbot` | AI chatbot messages | Auth |

## Documentation

- [Installation & Setup Guide](docs/installation.md)
- [System Architecture](docs/architecture.md)

## License

This project is for educational and demonstration purposes.
