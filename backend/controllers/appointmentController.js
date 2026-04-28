const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { createNotification } = require('../services/emailService');

exports.bookAppointment = async (req, res) => {
  try {
    const { slotId, reason } = req.body;

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found', 404);

    const slot = await Slot.findOneAndUpdate(
      { _id: slotId, isBooked: false, isBlocked: false },
      { isBooked: true },
      { new: true }
    );

    if (!slot) return sendError(res, 'Slot is no longer available', 400);

    const queueNumber =
      (await Appointment.countDocuments({
        doctor: slot.doctor,
        date: slot.date,
        status: { $nin: ['cancelled', 'rejected'] },
      })) + 1;

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: slot.doctor,
      slot: slot._id,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      reason,
      queueNumber,
    });

    const doctor = await Doctor.findById(slot.doctor).populate('user', 'name email');
    const patientUser = await User.findById(req.user._id);

    // Notify patient
    createNotification({
      recipient: req.user._id,
      type: 'appointment_confirmation',
      title: 'Appointment Booked',
      message: `Your appointment with Dr. ${doctor.user.name} on ${slot.date.toDateString()} at ${slot.startTime} has been booked. Queue #${queueNumber}.`,
      email: patientUser.email,
      relatedAppointment: appointment._id,
    }).catch(console.error);

    // Notify doctor
    createNotification({
      recipient: doctor.user._id,
      type: 'appointment_confirmation',
      title: 'New Appointment Request',
      message: `New appointment from ${patientUser.name} on ${slot.date.toDateString()} at ${slot.startTime}.`,
      email: doctor.user.email,
      relatedAppointment: appointment._id,
    }).catch(console.error);

    const populatedAppt = await Appointment.findById(appointment._id)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } });

    sendSuccess(res, { appointment: populatedAppt }, 'Appointment booked successfully', 201);
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const { cancelReason } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) return sendError(res, 'Appointment not found', 404);
    if (['cancelled', 'completed'].includes(appointment.status)) {
      return sendError(res, `Cannot cancel a ${appointment.status} appointment`, 400);
    }

    // Determine who is cancelling
    let cancelledBy;
    const patient = await Patient.findOne({ user: req.user._id });
    if (patient && patient._id.equals(appointment.patient)) {
      cancelledBy = 'patient';
    } else {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (doctor && doctor._id.equals(appointment.doctor)) {
        cancelledBy = 'doctor';
      } else if (req.user.role === 'admin') {
        cancelledBy = 'admin';
      } else {
        return sendError(res, 'Unauthorized', 403);
      }
    }

    appointment.status = 'cancelled';
    appointment.cancelledBy = cancelledBy;
    appointment.cancelReason = cancelReason;
    await appointment.save();

    await Slot.findByIdAndUpdate(appointment.slot, { isBooked: false });

    const doctorData = await Doctor.findById(appointment.doctor).populate('user', 'name email');
    const patientData = await Patient.findById(appointment.patient).populate('user', 'name email');

    const notifyUser = cancelledBy === 'patient' ? doctorData.user : patientData.user;
    createNotification({
      recipient: notifyUser._id,
      type: 'appointment_cancelled',
      title: 'Appointment Cancelled',
      message: `Appointment on ${appointment.date.toDateString()} at ${appointment.startTime} has been cancelled by ${cancelledBy}.`,
      email: notifyUser.email,
      relatedAppointment: appointment._id,
    }).catch(console.error);

    sendSuccess(res, { appointment }, 'Appointment cancelled successfully');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.rescheduleAppointment = async (req, res) => {
  try {
    const { newSlotId } = req.body;
    const oldAppointment = await Appointment.findById(req.params.id);

    if (!oldAppointment) return sendError(res, 'Appointment not found', 404);
    if (['cancelled', 'completed'].includes(oldAppointment.status)) {
      return sendError(res, `Cannot reschedule a ${oldAppointment.status} appointment`, 400);
    }

    const newSlot = await Slot.findOneAndUpdate(
      { _id: newSlotId, isBooked: false, isBlocked: false },
      { isBooked: true },
      { new: true }
    );

    if (!newSlot) return sendError(res, 'New slot is not available', 400);

    // Free old slot
    await Slot.findByIdAndUpdate(oldAppointment.slot, { isBooked: false });

    oldAppointment.status = 'rescheduled';
    await oldAppointment.save();

    const queueNumber =
      (await Appointment.countDocuments({
        doctor: newSlot.doctor,
        date: newSlot.date,
        status: { $nin: ['cancelled', 'rejected'] },
      })) + 1;

    const newAppointment = await Appointment.create({
      patient: oldAppointment.patient,
      doctor: oldAppointment.doctor,
      slot: newSlot._id,
      date: newSlot.date,
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
      reason: oldAppointment.reason,
      queueNumber,
      rescheduledFrom: oldAppointment._id,
    });

    const doctor = await Doctor.findById(oldAppointment.doctor).populate('user', 'name email');
    const patient = await Patient.findById(oldAppointment.patient).populate('user', 'name email');

    createNotification({
      recipient: doctor.user._id,
      type: 'appointment_rescheduled',
      title: 'Appointment Rescheduled',
      message: `${patient.user.name}'s appointment has been rescheduled to ${newSlot.date.toDateString()} at ${newSlot.startTime}.`,
      email: doctor.user.email,
      relatedAppointment: newAppointment._id,
    }).catch(console.error);

    sendSuccess(res, { appointment: newAppointment }, 'Appointment rescheduled successfully');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.acceptAppointment = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id });

    if (!appointment) return sendError(res, 'Appointment not found', 404);
    if (appointment.status !== 'pending') {
      return sendError(res, 'Only pending appointments can be accepted', 400);
    }

    appointment.status = 'confirmed';
    await appointment.save();

    const patient = await Patient.findById(appointment.patient).populate('user', 'name email');
    createNotification({
      recipient: patient.user._id,
      type: 'appointment_accepted',
      title: 'Appointment Confirmed',
      message: `Your appointment on ${appointment.date.toDateString()} at ${appointment.startTime} has been confirmed by the doctor.`,
      email: patient.user.email,
      relatedAppointment: appointment._id,
    }).catch(console.error);

    sendSuccess(res, { appointment }, 'Appointment accepted');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.rejectAppointment = async (req, res) => {
  try {
    const { reason } = req.body;
    const doctor = await Doctor.findOne({ user: req.user._id });
    const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id });

    if (!appointment) return sendError(res, 'Appointment not found', 404);
    if (appointment.status !== 'pending') {
      return sendError(res, 'Only pending appointments can be rejected', 400);
    }

    appointment.status = 'rejected';
    appointment.cancelReason = reason;
    await appointment.save();

    await Slot.findByIdAndUpdate(appointment.slot, { isBooked: false });

    const patient = await Patient.findById(appointment.patient).populate('user', 'name email');
    createNotification({
      recipient: patient.user._id,
      type: 'appointment_rejected',
      title: 'Appointment Rejected',
      message: `Your appointment on ${appointment.date.toDateString()} at ${appointment.startTime} has been rejected.${reason ? ' Reason: ' + reason : ''}`,
      email: patient.user.email,
      relatedAppointment: appointment._id,
    }).catch(console.error);

    sendSuccess(res, { appointment }, 'Appointment rejected');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.completeAppointment = async (req, res) => {
  try {
    const { notes } = req.body;
    const doctor = await Doctor.findOne({ user: req.user._id });
    const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id });

    if (!appointment) return sendError(res, 'Appointment not found', 404);
    if (appointment.status !== 'confirmed') {
      return sendError(res, 'Only confirmed appointments can be completed', 400);
    }

    appointment.status = 'completed';
    appointment.notes = notes;
    await appointment.save();

    sendSuccess(res, { appointment }, 'Appointment completed');
  } catch (error) {
    sendError(res, error.message);
  }
};
