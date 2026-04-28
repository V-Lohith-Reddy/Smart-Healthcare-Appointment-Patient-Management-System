const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  getProfile, updateProfile, searchDoctors, getDoctorDetail, getDoctorSlots,
  getAppointments, getAppointmentDetail, getRecords, getRecordDetail,
  getNotifications, markNotificationRead,
} = require('../controllers/patientController');

router.use(auth, roleCheck('patient'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/doctors', searchDoctors);
router.get('/doctors/:id', getDoctorDetail);
router.get('/doctors/:id/slots', getDoctorSlots);
router.get('/appointments', getAppointments);
router.get('/appointments/:id', getAppointmentDetail);
router.get('/records', getRecords);
router.get('/records/:id', getRecordDetail);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

module.exports = router;
