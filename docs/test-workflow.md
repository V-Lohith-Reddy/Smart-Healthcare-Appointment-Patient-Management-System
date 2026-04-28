# Complete Test Workflow

This guide walks you through testing every feature of the system end-to-end. Follow the steps in order — each phase builds on the previous one.

## Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@healthcare.com | admin123 |
| Doctor 1 | doctor1@healthcare.com | doctor123 |
| Doctor 2 | doctor2@healthcare.com | doctor123 |
| Patient | (you create during testing) | (you set during testing) |

---

## Phase 1: Admin Setup

1. Open **http://localhost:5173**
2. Click **Sign In**
3. Login with:
   - Email: `admin@healthcare.com`
   - Password: `admin123`
4. You'll land on the **Admin Dashboard**

### Create Departments

5. Go to **Departments** (sidebar)
6. Click **+ Add Department** and create these:
   - `Cardiology` — Heart and cardiovascular care
   - `Orthopedics` — Bone and joint care
   - `General Medicine` — General checkups
7. You should see 3 department cards

### Add Doctors

8. Go to **Manage Doctors** (sidebar)
9. Click **+ Add Doctor** and fill in:
   - Name: `John Smith`
   - Email: `doctor1@healthcare.com`
   - Password: `doctor123`
   - Phone: `9876543210`
   - Specialization: `Cardiologist`
   - Department: `Cardiology`
   - Experience: `10`
   - Consultation Fee: `500`
   - Available Days: Click `Mon`, `Tue`, `Wed`, `Thu`, `Fri`
10. Add a second doctor:
    - Name: `Sarah Wilson`
    - Email: `doctor2@healthcare.com`
    - Password: `doctor123`
    - Specialization: `Orthopedic Surgeon`
    - Department: `Orthopedics`
    - Experience: `8`
    - Fee: `600`
    - Days: `Mon`, `Wed`, `Fri`
11. You should see both doctors in the table
12. **Logout** (top-right icon)

---

## Phase 2: Doctor Sets Up Slots

13. **Login** as doctor:
    - Email: `doctor1@healthcare.com`
    - Password: `doctor123`
14. You'll land on **Doctor Dashboard**
15. Go to **Manage Slots** (sidebar)
16. In the "Generate Slots" section:
    - Start Date: **today's date**
    - End Date: **3-4 days from now**
    - Start Hour: `9`
    - End Hour: `17`
    - Click **Generate**
17. You should see a message like "16 slots generated"
18. The slot grid below should show green "Available" time blocks
19. Try clicking **Block** on one slot — it should turn gray
20. Go to **Profile** (sidebar) — verify your info, update bio if you want
21. **Logout**

---

## Phase 3: Patient Books Appointment

22. Click **Register** on the homepage
23. Create a patient account:
    - Name: `Ravi Kiran`
    - Email: `ravi@test.com`
    - Password: `patient123`
    - Phone: `1234567890`
24. You'll land on **Patient Dashboard**

### Find & Book Doctor

25. Go to **Find Doctors** (sidebar)
26. You should see Dr. John Smith's card
27. Try the **search filters** — type "Cardio" in specialization, click Search
28. Click **Book Appointment** on Dr. John Smith's card
29. You'll see the doctor's info at top
30. **Select a date** (pick a weekday you generated slots for)
31. Available time slots should appear as buttons
32. **Click a time slot** (e.g., 09:00 AM)
33. Type a reason: `Chest pain and shortness of breath`
34. Click **Confirm Booking**
35. You should get a success toast and redirect to My Appointments
36. **Check your email** — you should receive a booking confirmation email

### View Appointment

37. Go to **My Appointments** (sidebar)
38. You should see your appointment with status **"pending"**
39. Try the status filter buttons (All, Pending, etc.)

### Update Profile

40. Go to **Profile** (sidebar)
41. Fill in: Date of Birth, Gender, Blood Group, Address, Emergency Contact, Allergies
42. Click **Save Profile**

---

## Phase 4: Doctor Manages Appointment

43. **Logout** → Login as doctor: `doctor1@healthcare.com` / `doctor123`
44. On **Doctor Dashboard**, you should see the appointment under "Today's Schedule" (if you booked for today)
45. Go to **Daily Schedule** (sidebar)
46. Select the date you booked for
47. You should see Ravi Kiran's appointment as **"pending"**
48. Click the **green checkmark** (Accept) → status changes to **"confirmed"**
49. Check email — patient should receive a confirmation notification

### Add Diagnosis (do this BEFORE completing the appointment)

50. On the confirmed appointment, click the **purple file icon** (Add Diagnosis)
51. Fill in the diagnosis form:
    - Type: `Diagnosis`
    - Title: `Cardiac Evaluation`
    - Diagnosis: `Mild chest pain, ECG normal, stress test recommended`
    - Vital Signs: BP `120/80`, Heart Rate `72`, Temp `98.6`, Weight `70`
    - Add medication: Name `Aspirin`, Dosage `75mg`, Frequency `Once daily`, Duration `30 days`
    - Click **+ Add** to add another medication if desired
    - Click **Save Medical Record**
52. You should see a success toast

### Complete Appointment

53. Go back to **Daily Schedule**
54. Click the **blue checkmark** (Complete) on the appointment
55. Status should change to **"completed"**

### View Patient History

56. On any appointment, click the **Records** button
57. You should see the diagnosis you just created with medications and vital signs

---

## Phase 5: Patient Views Results

58. **Logout** → Login as patient: `ravi@test.com` / `patient123`
59. Go to **Health Records** (sidebar)
60. You should see the "Cardiac Evaluation" diagnosis with:
    - Diagnosis text
    - Medications (Aspirin 75mg)
    - The record type badge ("Diagnosis")
61. Try the type filter buttons (All, Diagnosis, Prescription, etc.)

### Upload a Report

62. Go to **Upload Reports** (sidebar)
63. Title: `Blood Test Report`
64. Description: `Routine blood work`
65. Upload any PDF or image file
66. Click **Upload Report**
67. Go back to **Health Records** — the uploaded report should appear as "Lab Report"

### Cancel Appointment Test

68. Book another appointment with Dr. John Smith (different date/time)
69. Go to **My Appointments**
70. Click **Cancel** on the new appointment
71. Enter a reason and confirm
72. The status should change to **"cancelled"**

---

## Phase 6: Admin Monitors Everything

73. **Logout** → Login as admin: `admin@healthcare.com` / `admin123`
74. **Admin Dashboard** should now show:
    - Total Patients count
    - Total Doctors count
    - Department count
    - Total Appointments count
    - Status breakdown cards (pending, confirmed, completed, cancelled)
    - **Bar chart** — appointments by department
    - **Line chart** — daily appointment trends

75. Go to **Appointments** (sidebar)
    - You should see all appointments across all doctors and patients
    - Try filtering by status and by date

76. Go to **Manage Patients** (sidebar)
    - You should see the registered patients
    - Try the **Deactivate** button (this blocks their login)
    - Re-activate after testing

77. Go to **Reports** (sidebar)
    - Set a date range (from a week ago to today)
    - Select a department or "All"
    - Click **Generate Report**
    - You should see a filtered appointment table with totals

---

## Phase 7: Test Notifications

78. While logged in as any user, click the **bell icon** in the navbar
79. You should see notifications for:
    - Appointment booked
    - Appointment accepted/confirmed
    - Appointment cancelled
80. Click on unread notifications to mark them as read (blue highlight disappears)
81. Click **Mark all as read**

---

## Phase 8: Test AI Chatbot

### As Patient

82. Login as patient: `ravi@test.com` / `patient123`
83. Click the **blue chat bubble** (bottom-right corner)
84. You should see a greeting with patient-specific options
85. Try these messages:
    - `"I have been having chest pain and dizziness. Which doctor should I see?"`
      → Should suggest Cardiology department and Dr. John Smith
    - `"What medications am I currently on?"`
      → Should mention Aspirin 75mg from the diagnosis record
    - `"When is my next appointment?"`
      → Should reference your appointment data
    - `"What are the side effects of Aspirin?"`
      → Should explain the medication
    - `"I have a headache and fever, what could it be?"`
      → Should suggest possible conditions with cautious language and recommend a doctor visit

### As Doctor

86. **Logout** → Login as doctor: `doctor1@healthcare.com` / `doctor123`
87. Click the **green chat bubble** (bottom-right)
88. You should see a doctor-specific greeting
89. Try these messages:
    - `"How many patients do I have today?"`
      → Should give count from today's schedule
    - `"Are there any critical patients I should watch?"`
      → Should flag patients with multiple chronic conditions or allergies
    - `"Give me my appointment statistics for the last month"`
      → Should show counts by status (completed, pending, cancelled, etc.)
    - `"Summarize today's schedule"`
      → Should list patients, times, and reasons

### As Admin

90. **Logout** → Login as admin: `admin@healthcare.com` / `admin123`
91. Click the **purple chat bubble** (bottom-right)
92. You should see an admin-specific greeting
93. Try these messages:
    - `"Give me today's hospital report"`
      → Should show total patients, doctors, appointments, department utilization
    - `"Which department is busiest?"`
      → Should analyze department appointment data
    - `"How is the doctor workload distributed?"`
      → Should show which doctors have the most appointments
    - `"What are the busiest days of the week?"`
      → Should identify high-traffic days
    - `"Any recommendations to improve hospital efficiency?"`
      → Should provide data-driven suggestions

---

## Phase 9: Edge Case Testing

### Role Isolation
94. While logged in as patient, open the chatbot and ask `"How many doctors are in the hospital?"` or `"Show me admin reports"`
    → Should NOT reveal admin-level stats. Should only discuss patient-relevant info.

### Empty States
95. Register a brand-new patient (no appointments or records yet)
    - Dashboard should show "No upcoming appointments" and "No health records"
    - Chatbot should still work, offering general health guidance and doctor search

### Slot Unavailability
96. Try booking the same slot that was already booked
    → Should show "Slot is no longer available" error

### Deactivated Account
97. As admin, deactivate a patient account
98. Try logging in as that patient
    → Should get "Account has been deactivated" error

---

## Verification Checklist

| Feature | Status |
|---------|--------|
| Admin can create departments | [ ] |
| Admin can add doctors | [ ] |
| Doctor can generate time slots | [ ] |
| Doctor can block/unblock slots | [ ] |
| Patient can register | [ ] |
| Patient can search doctors | [ ] |
| Patient can book appointment | [ ] |
| Patient receives email notification | [ ] |
| Doctor can accept appointment | [ ] |
| Doctor can add diagnosis with medications | [ ] |
| Doctor can complete appointment | [ ] |
| Patient can view health records | [ ] |
| Patient can upload reports | [ ] |
| Patient can cancel appointment | [ ] |
| Admin dashboard shows analytics charts | [ ] |
| Admin can view all appointments | [ ] |
| Admin can generate reports | [ ] |
| Admin can activate/deactivate patients | [ ] |
| Notification bell shows unread count | [ ] |
| Notifications can be marked as read | [ ] |
| AI Chatbot works for patient (symptom analysis, prescriptions) | [ ] |
| AI Chatbot works for doctor (schedule, critical patients) | [ ] |
| AI Chatbot works for admin (hospital stats, workload) | [ ] |
| Role isolation (patient can't see admin data in chatbot) | [ ] |
| Chat widget color changes per role (blue/green/purple) | [ ] |
