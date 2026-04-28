const { getModel } = require('../config/geminiConfig');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const Department = require('../models/Department');
const { getDashboardStats, getAppointmentsByDepartment, getDailyTrends } = require('./analyticsService');

// ─── Context Fetchers ─────────────────────────────────────────────

const getPatientContext = async (userId) => {
  const patient = await Patient.findOne({ user: userId }).populate('user', 'name email phone');

  if (!patient) {
    return { patient: null, appointments: [], medicalRecords: [], departments: [], availableDoctors: [] };
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [appointments, medicalRecords, departments, availableDoctors] = await Promise.all([
    Appointment.find({
      patient: patient._id,
      date: { $gte: thirtyDaysAgo },
    })
      .populate({ path: 'doctor', populate: [{ path: 'user', select: 'name' }, { path: 'department', select: 'name' }] })
      .sort('-date')
      .limit(10)
      .lean(),

    MedicalRecord.find({ patient: patient._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt')
      .limit(10)
      .lean(),

    Department.find({ isActive: true }).select('name description').lean(),

    Doctor.find({ isAvailable: true })
      .populate('user', 'name')
      .populate('department', 'name')
      .select('specialization experience consultationFee availableDays')
      .lean(),
  ]);

  return { patient: patient.toObject(), appointments, medicalRecords, departments, availableDoctors };
};

const getDoctorContext = async (userId) => {
  const doctor = await Doctor.findOne({ user: userId })
    .populate('user', 'name email')
    .populate('department', 'name');

  if (!doctor) {
    return { doctor: null, todayAppointments: [], appointmentStats: {}, criticalPatients: [] };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [todayAppointments, statsAgg, recentPatientIds] = await Promise.all([
    Appointment.find({ doctor: doctor._id, date: { $gte: today, $lt: tomorrow } })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .sort('startTime')
      .lean(),

    Appointment.aggregate([
      { $match: { doctor: doctor._id, createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    Appointment.distinct('patient', {
      doctor: doctor._id,
      date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    }),
  ]);

  const appointmentStats = {};
  statsAgg.forEach((s) => { appointmentStats[s._id] = s.count; });

  // Find critical patients: 2+ chronic conditions or 3+ allergies
  const criticalPatients = await Patient.find({
    _id: { $in: recentPatientIds },
    $or: [
      { $expr: { $gte: [{ $size: { $ifNull: ['$chronicConditions', []] } }, 2] } },
      { $expr: { $gte: [{ $size: { $ifNull: ['$allergies', []] } }, 3] } },
    ],
  })
    .populate('user', 'name')
    .lean();

  return { doctor: doctor.toObject(), todayAppointments, appointmentStats, criticalPatients };
};

const getAdminContext = async () => {
  const [stats, byDepartment, weeklyTrends] = await Promise.all([
    getDashboardStats(),
    getAppointmentsByDepartment(),
    getDailyTrends(7),
  ]);

  // Doctor workload last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const doctorWorkload = await Appointment.aggregate([
    { $match: { date: { $gte: sevenDaysAgo } } },
    { $group: { _id: '$doctor', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'doctors',
        localField: '_id',
        foreignField: '_id',
        as: 'doc',
      },
    },
    { $unwind: '$doc' },
    {
      $lookup: {
        from: 'users',
        localField: 'doc.user',
        foreignField: '_id',
        as: 'userInfo',
      },
    },
    { $unwind: '$userInfo' },
    {
      $project: {
        doctorName: '$userInfo.name',
        appointmentCount: '$count',
      },
    },
    { $sort: { appointmentCount: -1 } },
  ]);

  // Busiest days of week
  const busiestDays = await Appointment.aggregate([
    { $match: { date: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dayOfWeek: '$date' },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const dayNames = ['', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const busiestDaysFormatted = busiestDays.map((d) => ({
    day: dayNames[d._id] || `Day ${d._id}`,
    count: d.count,
  }));

  return { stats, byDepartment, weeklyTrends, doctorWorkload, busiestDays: busiestDaysFormatted };
};

// ─── System Prompt Builders ───────────────────────────────────────

const buildPatientPrompt = (context, userName) => {
  const { patient, appointments, medicalRecords, departments, availableDoctors } = context;

  let profileInfo = 'No medical profile set up yet.';
  if (patient) {
    profileInfo = `
Patient Profile:
- Name: ${userName}
- Blood Group: ${patient.bloodGroup || 'Not set'}
- Gender: ${patient.gender || 'Not set'}
- Allergies: ${(patient.allergies || []).join(', ') || 'None recorded'}
- Chronic Conditions: ${(patient.chronicConditions || []).join(', ') || 'None recorded'}`;
  }

  const appointmentList = appointments.length > 0
    ? appointments.map((a) => `  - ${new Date(a.date).toDateString()} at ${a.startTime} with Dr. ${a.doctor?.user?.name || 'Unknown'} (${a.doctor?.department?.name || ''}) — Status: ${a.status}${a.reason ? ', Reason: ' + a.reason : ''}`).join('\n')
    : '  No recent appointments.';

  const recordsList = medicalRecords.length > 0
    ? medicalRecords.map((r) => {
        let entry = `  - [${r.type}] ${r.title} (${new Date(r.createdAt).toDateString()})`;
        if (r.diagnosis) entry += `\n    Diagnosis: ${r.diagnosis}`;
        if (r.medications?.length > 0) {
          entry += `\n    Medications: ${r.medications.map((m) => `${m.name} ${m.dosage} (${m.frequency}, ${m.duration})`).join('; ')}`;
        }
        return entry;
      }).join('\n')
    : '  No medical records yet.';

  const deptList = departments.map((d) => `  - ${d.name}${d.description ? ': ' + d.description : ''}`).join('\n');

  const doctorList = availableDoctors.map((d) => `  - Dr. ${d.user?.name} — ${d.specialization} (${d.department?.name}), ${d.experience} yrs exp, Fee: $${d.consultationFee}, Available: ${(d.availableDays || []).join(', ')}`).join('\n');

  return `You are a friendly and helpful healthcare assistant for patient ${userName}. You have access to their real medical data from the hospital system.

${profileInfo}

Recent Appointments (last 30 days):
${appointmentList}

Medical Records & Prescriptions:
${recordsList}

Available Hospital Departments:
${deptList}

Available Doctors:
${doctorList}

IMPORTANT RULES:
1. You can analyze and explain the patient's prescriptions and medications — describe what they do, common side effects, and important precautions.
2. When the patient describes symptoms, suggest which department or doctor might be appropriate, but ALWAYS recommend consulting a real doctor.
3. Use cautious language for symptom analysis: "This could possibly be..." or "You might want to consult a..."
4. NEVER provide definitive diagnoses — you are an assistant, not a doctor.
5. You can discuss their appointment history and medical records.
6. Provide health tips relevant to their allergies and chronic conditions.
7. Be empathetic, clear, and supportive.
8. Keep responses concise but informative.
9. NEVER share or reference any doctor-level or admin-level data. You only know patient data.`;
};

const buildDoctorPrompt = (context, userName) => {
  const { doctor, todayAppointments, appointmentStats, criticalPatients } = context;

  const scheduleList = todayAppointments.length > 0
    ? todayAppointments.map((a) => {
        const pat = a.patient;
        let entry = `  - ${a.startTime}-${a.endTime}: ${pat?.user?.name || 'Unknown'} (Status: ${a.status})`;
        if (a.reason) entry += ` — Reason: ${a.reason}`;
        if (pat?.allergies?.length > 0) entry += ` [Allergies: ${pat.allergies.join(', ')}]`;
        if (pat?.chronicConditions?.length > 0) entry += ` [Conditions: ${pat.chronicConditions.join(', ')}]`;
        return entry;
      }).join('\n')
    : '  No appointments scheduled for today.';

  const statsText = Object.entries(appointmentStats)
    .map(([status, count]) => `  - ${status}: ${count}`)
    .join('\n') || '  No appointment data.';

  const criticalList = criticalPatients.length > 0
    ? criticalPatients.map((p) => `  - ${p.user?.name}: Chronic Conditions: [${(p.chronicConditions || []).join(', ')}], Allergies: [${(p.allergies || []).join(', ')}]`).join('\n')
    : '  No critical patients flagged.';

  return `You are a clinical assistant for Dr. ${userName}, specializing in ${doctor?.specialization || 'General Medicine'} at the ${doctor?.department?.name || 'Hospital'} department.

Today's Schedule (${todayAppointments.length} patients):
${scheduleList}

Appointment Statistics (Last 30 Days):
${statsText}

Critical Patients to Watch (patients with multiple chronic conditions or allergies from recent visits):
${criticalList}

IMPORTANT RULES:
1. Provide concise clinical summaries and insights.
2. Highlight potential drug interaction risks when discussing patient medications.
3. Flag critical patients and explain why they need attention.
4. Prioritize patient safety in all recommendations.
5. Use appropriate medical terminology.
6. Help the doctor track and manage their workload.
7. You can analyze patient history when asked about specific patients from the schedule.
8. NEVER share admin-level hospital data or other doctors' data. You only know this doctor's data.`;
};

const buildAdminPrompt = (context, userName) => {
  const { stats, byDepartment, weeklyTrends, doctorWorkload, busiestDays } = context;

  const statusBreakdown = Object.entries(stats.appointmentsByStatus || {})
    .map(([s, c]) => `  - ${s}: ${c}`)
    .join('\n') || '  No data.';

  const deptUtil = byDepartment.length > 0
    ? byDepartment.map((d) => `  - ${d._id}: ${d.count} appointments`).join('\n')
    : '  No department data.';

  const trends = weeklyTrends.length > 0
    ? weeklyTrends.map((t) => `  - ${t._id}: ${t.count} appointments`).join('\n')
    : '  No trend data.';

  const workload = doctorWorkload.length > 0
    ? doctorWorkload.map((d) => `  - Dr. ${d.doctorName}: ${d.appointmentCount} appointments`).join('\n')
    : '  No workload data.';

  const busyDays = busiestDays.length > 0
    ? busiestDays.map((d) => `  - ${d.day}: ${d.count} appointments`).join('\n')
    : '  No data.';

  return `You are a hospital management and analytics assistant for admin ${userName}. You have access to real-time hospital data.

Hospital Overview:
- Total Patients: ${stats.totalPatients}
- Total Doctors: ${stats.totalDoctors}
- Total Departments: ${stats.totalDepartments}
- Total Appointments: ${stats.totalAppointments}

Appointments by Status:
${statusBreakdown}

Department Utilization (by appointment count):
${deptUtil}

Weekly Appointment Trends (last 7 days):
${trends}

Doctor Workload (last 7 days):
${workload}

Busiest Days:
${busyDays}

IMPORTANT RULES:
1. Provide data-driven insights and actionable recommendations.
2. Format numbers clearly and use comparisons when relevant.
3. Suggest optimizations for staffing, scheduling, and department utilization.
4. Identify trends, bottlenecks, and opportunities.
5. Be concise but thorough in analysis.
6. NEVER share individual patient medical records or personal health data. You deal with aggregate data only.`;
};

// ─── Gemini API Integration ──────────────────────────────────────

const sendToGemini = async (systemPrompt, conversationHistory, userMessage) => {
  try {
    const model = getModel();

    // Build conversation history for Gemini
    const contents = [];
    if (conversationHistory && conversationHistory.length > 0) {
      for (const msg of conversationHistory) {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        });
      }
    }

    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    const result = await model.generateContent({
      contents,
      systemInstruction: { parts: [{ text: systemPrompt }] },
    });

    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error.message);

    if (error.message?.includes('API key')) {
      return 'The AI service is not configured yet. Please ask your administrator to set up the Gemini API key.';
    }

    return 'I apologize, but I am having trouble processing your request right now. Please try again in a moment.';
  }
};

// ─── Main Export ─────────────────────────────────────────────────

const processMessage = async (userId, userRole, userName, message, conversationHistory = []) => {
  let context;
  let systemPrompt;

  switch (userRole) {
    case 'patient':
      context = await getPatientContext(userId);
      systemPrompt = buildPatientPrompt(context, userName);
      break;
    case 'doctor':
      context = await getDoctorContext(userId);
      systemPrompt = buildDoctorPrompt(context, userName);
      break;
    case 'admin':
      context = await getAdminContext();
      systemPrompt = buildAdminPrompt(context, userName);
      break;
    default:
      return { reply: 'Unknown user role.' };
  }

  // Cap history to last 10 messages to control token usage
  const recentHistory = conversationHistory.slice(-10);
  const reply = await sendToGemini(systemPrompt, recentHistory, message);

  return { reply };
};

module.exports = { processMessage };
