const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  bookAppointment, cancelAppointment, rescheduleAppointment,
  acceptAppointment, rejectAppointment, completeAppointment,
} = require('../controllers/appointmentController');

router.use(auth);

router.post('/', bookAppointment);
router.put('/:id/cancel', cancelAppointment);
router.put('/:id/reschedule', rescheduleAppointment);
router.put('/:id/accept', acceptAppointment);
router.put('/:id/reject', rejectAppointment);
router.put('/:id/complete', completeAppointment);

module.exports = router;
