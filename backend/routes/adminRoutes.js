const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  addDoctor, getDoctors, updateDoctor, deleteDoctor,
  getPatients, updatePatientStatus, getAllAppointments,
  getAnalytics, getReports,
} = require('../controllers/adminController');

router.use(auth, roleCheck('admin'));

router.post('/doctors', addDoctor);
router.get('/doctors', getDoctors);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);
router.get('/patients', getPatients);
router.put('/patients/:id/status', updatePatientStatus);
router.get('/appointments', getAllAppointments);
router.get('/analytics', getAnalytics);
router.get('/reports', getReports);

module.exports = router;
