const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const MedicalRecord = require('../models/MedicalRecord');
const Slot = require('../models/Slot');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { generateSlotsForDoctor } = require('../services/slotService');

exports.getProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate('user', '-password')
      .populate('department', 'name');
    if (!doctor) return sendError(res, 'Doctor profile not found', 404);
    sendSuccess(res, { doctor });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { bio, consultationFee, availableDays, slotDuration, name, phone } = req.body;

    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { bio, consultationFee, availableDays, slotDuration },
      { new: true, runValidators: true }
    )
      .populate('user', '-password')
      .populate('department', 'name');

    if (name || phone) {
      await User.findByIdAndUpdate(req.user._id, {
        ...(name && { name }),
        ...(phone && { phone }),
      });
    }

    sendSuccess(res, { doctor }, 'Profile updated');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getSchedule = async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found', 404);

    const query = { doctor: doctor._id };
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    }

    const appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone avatar' } })
      .sort('startTime');

    sendSuccess(res, { appointments });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found', 404);

    const query = { doctor: doctor._id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone avatar' } })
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
    const doctor = await Doctor.findOne({ user: req.user._id });
    const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone avatar' } });

    if (!appointment) return sendError(res, 'Appointment not found', 404);
    sendSuccess(res, { appointment });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getPatientRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patient: req.params.patientId })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt');

    sendSuccess(res, { records });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.createRecord = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found', 404);

    const { patientId, appointmentId, type, title, description, diagnosis, medications, vitalSigns } = req.body;

    const record = await MedicalRecord.create({
      patient: patientId,
      doctor: doctor._id,
      appointment: appointmentId,
      type,
      title,
      description,
      diagnosis,
      medications,
      vitalSigns,
    });

    sendSuccess(res, { record }, 'Medical record created', 201);
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.generateSlots = async (req, res) => {
  try {
    const { startDate, endDate, startHour = 9, endHour = 17 } = req.body;
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found', 404);

    const start = new Date(startDate);
    const end = new Date(endDate);
    const allSlots = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      if (doctor.availableDays.includes(dayName)) {
        const slots = await generateSlotsForDoctor(
          doctor._id,
          new Date(d),
          startHour,
          endHour,
          doctor.slotDuration
        );
        allSlots.push(...slots);
      }
    }

    sendSuccess(res, { slots: allSlots, count: allSlots.length }, 'Slots generated');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.blockSlot = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const slot = await Slot.findOneAndUpdate(
      { _id: req.params.id, doctor: doctor._id, isBooked: false },
      { isBlocked: true },
      { new: true }
    );
    if (!slot) return sendError(res, 'Slot not found or already booked', 404);
    sendSuccess(res, { slot }, 'Slot blocked');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.unblockSlot = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const slot = await Slot.findOneAndUpdate(
      { _id: req.params.id, doctor: doctor._id },
      { isBlocked: false },
      { new: true }
    );
    if (!slot) return sendError(res, 'Slot not found', 404);
    sendSuccess(res, { slot }, 'Slot unblocked');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getSlots = async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found', 404);

    const query = { doctor: doctor._id };
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      query.date = d;
    }

    const slots = await Slot.find(query).sort('date startTime');
    sendSuccess(res, { slots });
  } catch (error) {
    sendError(res, error.message);
  }
};
