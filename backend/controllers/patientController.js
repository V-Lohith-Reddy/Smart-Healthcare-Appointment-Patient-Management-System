const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Slot = require('../models/Slot');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const Notification = require('../models/Notification');
const { sendSuccess, sendError } = require('../utils/apiResponse');

exports.getProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id }).populate('user', '-password');
    if (!patient) return sendError(res, 'Patient profile not found', 404);
    sendSuccess(res, { patient });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { dateOfBirth, gender, bloodGroup, address, emergencyContact, allergies, chronicConditions, name, phone } = req.body;

    const patient = await Patient.findOneAndUpdate(
      { user: req.user._id },
      { dateOfBirth, gender, bloodGroup, address, emergencyContact, allergies, chronicConditions },
      { new: true, runValidators: true }
    ).populate('user', '-password');

    if (name || phone) {
      await User.findByIdAndUpdate(req.user._id, {
        ...(name && { name }),
        ...(phone && { phone }),
      });
    }

    sendSuccess(res, { patient }, 'Profile updated successfully');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.searchDoctors = async (req, res) => {
  try {
    const { specialization, department, name, page = 1, limit = 10 } = req.query;
    const query = { isAvailable: true };

    if (specialization) query.specialization = new RegExp(specialization, 'i');
    if (department) query.department = department;

    let doctorQuery = Doctor.find(query)
      .populate({
        path: 'user',
        select: 'name email phone avatar',
        ...(name && { match: { name: new RegExp(name, 'i') } }),
      })
      .populate('department', 'name')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    let doctors = await doctorQuery;
    doctors = doctors.filter((d) => d.user !== null);

    const total = await Doctor.countDocuments(query);

    sendSuccess(res, { doctors, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getDoctorDetail = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email phone avatar')
      .populate('department', 'name');

    if (!doctor) return sendError(res, 'Doctor not found', 404);
    sendSuccess(res, { doctor });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getDoctorSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return sendError(res, 'Date is required', 400);

    const slotDate = new Date(date);
    slotDate.setHours(0, 0, 0, 0);

    const slots = await Slot.find({
      doctor: req.params.id,
      date: slotDate,
      isBooked: false,
      isBlocked: false,
    }).sort('startTime');

    sendSuccess(res, { slots });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found', 404);

    const query = { patient: patient._id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email phone avatar' } })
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

exports.getAppointmentDetail = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    const appointment = await Appointment.findOne({ _id: req.params.id, patient: patient._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email phone avatar' } })
      .populate({ path: 'doctor', populate: { path: 'department', select: 'name' } });

    if (!appointment) return sendError(res, 'Appointment not found', 404);
    sendSuccess(res, { appointment });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getRecords = async (req, res) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found', 404);

    const query = { patient: patient._id };
    if (type) query.type = type;

    const records = await MedicalRecord.find(query)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await MedicalRecord.countDocuments(query);

    sendSuccess(res, { records, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getRecordDetail = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    const record = await MedicalRecord.findOne({ _id: req.params.id, patient: patient._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .populate('appointment');

    if (!record) return sendError(res, 'Record not found', 404);
    sendSuccess(res, { record });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    const total = await Notification.countDocuments({ recipient: req.user._id });

    sendSuccess(res, { notifications, unreadCount, total, page: parseInt(page) });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return sendError(res, 'Notification not found', 404);
    sendSuccess(res, { notification });
  } catch (error) {
    sendError(res, error.message);
  }
};
