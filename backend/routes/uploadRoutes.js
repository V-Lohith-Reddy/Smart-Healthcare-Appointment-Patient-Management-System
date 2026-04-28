const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../config/multer');
const { uploadReport, uploadPrescription, uploadAvatar } = require('../controllers/uploadController');

router.post('/report', auth, roleCheck('patient'), (req, res, next) => {
  req.uploadType = 'report';
  next();
}, upload.single('file'), uploadReport);

router.post('/prescription', auth, roleCheck('doctor'), (req, res, next) => {
  req.uploadType = 'prescription';
  next();
}, upload.single('file'), uploadPrescription);

router.post('/avatar', auth, (req, res, next) => {
  req.uploadType = 'avatar';
  next();
}, upload.single('file'), uploadAvatar);

module.exports = router;
