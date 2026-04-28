const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  getProfile, updateProfile, getSchedule, getAppointments, getAppointmentDetail,
  getPatientRecords, createRecord, generateSlots, blockSlot, unblockSlot, getSlots,
} = require('../controllers/doctorController');

router.use(auth, roleCheck('doctor'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/schedule', getSchedule);
router.get('/appointments', getAppointments);
router.get('/appointments/:id', getAppointmentDetail);
router.get('/patients/:patientId/records', getPatientRecords);
router.post('/records', createRecord);
router.post('/slots/generate', generateSlots);
router.put('/slots/:id/block', blockSlot);
router.put('/slots/:id/unblock', unblockSlot);
router.get('/slots', getSlots);

module.exports = router;
