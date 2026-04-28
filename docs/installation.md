# Installation & Setup Guide

This guide walks you through setting up the Smart Healthcare Appointment & Patient Management System on your local machine.

## Prerequisites

Ensure you have the following installed:

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | v18 or higher | Runtime for backend and frontend |
| npm | v9 or higher | Package manager (comes with Node.js) |
| MongoDB | v6 or higher | Database (local or Atlas cloud) |
| Git | Any recent version | Version control |

### Verify installations

```bash
node --version    # Should show v18.x or higher
npm --version     # Should show v9.x or higher
mongod --version  # Should show v6.x or higher
```

## Step 1: Clone the Project

```bash
cd ~/Desktop   # or your preferred directory
git clone <repository-url> smart-healthcare-system
cd smart-healthcare-system
```

Or if you already have the folder, navigate to it:

```bash
cd "smart-healtcare-appointment-and-patient-management-system"
```

## Step 2: Backend Setup

### 2.1 Install dependencies

```bash
cd backend
npm install
```

This installs: express, mongoose, cors, dotenv, bcryptjs, jsonwebtoken, express-validator, nodemailer, multer, @google/generative-ai.

### 2.2 Configure environment variables

The backend uses a `.env` file for configuration. Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/healthcare_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

### Configuration details:

**MongoDB URI**
- For local MongoDB: `mongodb://localhost:27017/healthcare_db`
- For MongoDB Atlas: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/healthcare_db`

**JWT Secret**
- Use any long random string. This is used to sign authentication tokens.
- Example: `my_healthcare_jwt_secret_2024_very_long_string`

**Gmail Email (for notifications)**
1. Use a Gmail account
2. Enable 2-Factor Authentication on your Google account
3. Generate an App Password:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" as the app
   - Copy the 16-character password
4. Set `EMAIL_USER` to your Gmail address
5. Set `EMAIL_PASS` to the 16-character app password

**Gemini API Key (for AI chatbot)**
1. Go to https://aistudio.google.com/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and set it as `GEMINI_API_KEY`

### 2.3 Create upload directories

```bash
mkdir -p uploads/reports uploads/prescriptions uploads/avatars
```

### 2.4 Seed the admin account

```bash
npm run seed
```

This creates the default admin user:
- **Email:** `admin@healthcare.com`
- **Password:** `admin123`

### 2.5 Start the backend server

```bash
npm start
```

You should see:
```
Server running on port 5000
MongoDB Connected: localhost
```

Verify by opening http://localhost:5000/api/health in your browser. You should see:
```json
{ "success": true, "message": "API is running" }
```

## Step 3: Frontend Setup

Open a **new terminal** (keep the backend running):

### 3.1 Install dependencies

```bash
cd frontend
npm install
```

This installs: react, react-router-dom, axios, tailwindcss, react-icons, react-hot-toast, recharts.

### 3.2 Configure environment (optional)

The frontend `.env` file is pre-configured:

```env
VITE_API_URL=http://localhost:5000/api
```

This is only needed if your backend runs on a different port.

### 3.3 Start the development server

```bash
npm run dev
```

You should see:
```
VITE vX.X.X  ready in XXms
➜ Local: http://localhost:5173/
```

## Step 4: Access the Application

Open http://localhost:5173 in your browser.

### First-time setup flow:

1. **Login as Admin** (`admin@healthcare.com` / `admin123`)
2. Go to **Departments** → Create departments (e.g., Cardiology, Orthopedics, General Medicine)
3. Go to **Manage Doctors** → Add doctors with their specializations and departments
4. **Logout**
5. Login as a **Doctor** → Go to **Manage Slots** → Generate time slots for upcoming days
6. **Logout**
7. **Register** as a new patient from the homepage
8. **Find Doctors** → **Book an appointment**

## Troubleshooting

### MongoDB connection failed
```
MongoDB Connection Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Fix:** Make sure MongoDB is running:
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Email notifications not sending
- Verify your Gmail app password is correct (16 characters, no spaces)
- Ensure 2-Factor Authentication is enabled on your Google account
- Check that "Less secure app access" is NOT what you're using — use App Passwords instead

### AI Chatbot not responding
- Verify `GEMINI_API_KEY` is set in `backend/.env`
- Ensure the key is valid at https://aistudio.google.com/apikey
- Check backend console for error messages
- The chatbot only appears when you are logged in

### Port already in use
```bash
# Find and kill process on port 5000 (backend)
npx kill-port 5000

# Find and kill process on port 5173 (frontend)
npx kill-port 5173
```

### Frontend build for production

```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/`. These can be served by any static file server or deployed to Vercel/Netlify.

## Running Both Servers Simultaneously

You need two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | API server port (default: 5000) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key for JWT token signing |
| `JWT_EXPIRE` | No | Token expiry duration (default: 7d) |
| `EMAIL_HOST` | Yes | SMTP host (smtp.gmail.com for Gmail) |
| `EMAIL_PORT` | Yes | SMTP port (587 for Gmail) |
| `EMAIL_USER` | Yes | Gmail address for sending notifications |
| `EMAIL_PASS` | Yes | Gmail app password (16 characters) |
| `CLIENT_URL` | Yes | Frontend URL for CORS (http://localhost:5173) |
| `GEMINI_API_KEY` | Yes | Google Gemini API key for AI chatbot |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | No | Backend API base URL (default: /api via proxy) |
