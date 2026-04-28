const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { getDashboardStats, getAppointmentsByDepartment, getDailyTrends } = require('../services/analyticsService');

exports.addDoctor = async (req, res) => {
  try {
    const { name, email, password, phone, specialization, department, qualifications, experience, consultationFee, availableDays, bio } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return sendError(res, 'Email already registered', 400);

    const user = await User.create({ name, email, password, phone, role: 'doctor' });

    const doctor = await Doctor.create({
      user: user._id,
      specialization,
      department,
      qualifications,
      experience,
      consultationFee,
      availableDays,
      bio,
    });

    const populated = await Doctor.findById(doctor._id)
      .populate('user', '-password')
      .populate('department', 'name');

    sendSuccess(res, { doctor: populated }, 'Doctor added successfully', 201);
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const doctors = await Doctor.find()
      .populate('user', '-password')
      .populate('department', 'name')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Doctor.countDocuments();
    sendSuccess(res, { doctors, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.updateDoctor = async (req, res) => {
  try {
    const { specialization, department, qualifications, experience, consultationFee, availableDays, bio, isAvailable, name, phone } = req.body;

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { specialization, department, qualifications, experience, consultationFee, availableDays, bio, isAvailable },
      { new: true, runValidators: true }
    ).populate('user', '-password').populate('department', 'name');

    if (!doctor) return sendError(res, 'Doctor not found', 404);

    if (name || phone) {
      await User.findByIdAndUpdate(doctor.user._id, {
        ...(name && { name }),
        ...(phone && { phone }),
      });
    }

    sendSuccess(res, { doctor }, 'Doctor updated');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return sendError(res, 'Doctor not found', 404);

    await User.findByIdAndUpdate(doctor.user, { isActive: false });
    doctor.isAvailable = false;
    await doctor.save();

    sendSuccess(res, null, 'Doctor deactivated');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getPatients = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const patients = await Patient.find()
      .populate('user', '-password')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Patient.countDocuments();
    sendSuccess(res, { patients, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.updatePatientStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found', 404);

    await User.findByIdAndUpdate(patient.user, { isActive });
    sendSuccess(res, null, `Patient ${isActive ? 'activated' : 'deactivated'}`);
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getAllAppointments = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    }

    const appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: { path: 'department', select: 'name' } })
      .sort('-date')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);
    sendSuccess(res, { appointments, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const [stats, byDepartment, dailyTrends] = await Promise.all([
      getDashboardStats(),
      getAppointmentsByDepartment(),
      getDailyTrends(),
    ]);

    sendSuccess(res, { stats, byDepartment, dailyTrends });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getReports = async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;
    const query = {};

    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    let appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: [{ path: 'user', select: 'name' }, { path: 'department', select: 'name' }] })
      .sort('-date');

    if (department) {
      appointments = appointments.filter(
        (a) => a.doctor && a.doctor.department && a.doctor.department._id.toString() === department
      );
    }

    sendSuccess(res, { appointments, total: appointments.length });
  } catch (error) {
    sendError(res, error.message);
  }
};
