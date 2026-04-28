const ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
  ADMIN: 'admin',
};

const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
  RESCHEDULED: 'rescheduled',
};

const RECORD_TYPES = {
  DIAGNOSIS: 'diagnosis',
  LAB_REPORT: 'lab_report',
  PRESCRIPTION: 'prescription',
  SURGERY: 'surgery',
  ALLERGY: 'allergy',
  GENERAL: 'general',
};

const NOTIFICATION_TYPES = {
  APPOINTMENT_CONFIRMATION: 'appointment_confirmation',
  APPOINTMENT_REMINDER: 'appointment_reminder',
  APPOINTMENT_CANCELLED: 'appointment_cancelled',
  APPOINTMENT_RESCHEDULED: 'appointment_rescheduled',
  APPOINTMENT_REJECTED: 'appointment_rejected',
  APPOINTMENT_ACCEPTED: 'appointment_accepted',
  NEW_REPORT: 'new_report',
  GENERAL: 'general',
};

module.exports = { ROLES, APPOINTMENT_STATUS, RECORD_TYPES, NOTIFICATION_TYPES };
