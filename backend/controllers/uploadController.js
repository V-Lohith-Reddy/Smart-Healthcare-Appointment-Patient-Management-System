const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');

exports.uploadReport = async (req, res) => {
  try {
    if (!req.file) return sendError(res, 'No file uploaded', 400);

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found', 404);

    const record = await MedicalRecord.create({
      patient: patient._id,
      type: 'lab_report',
      title: req.body.title || 'Lab Report',
      description: req.body.description,
      attachments: [
        {
          fileName: req.file.originalname,
          filePath: req.file.path.replace(/\\/g, '/'),
          fileType: req.file.mimetype,
        },
      ],
    });

    sendSuccess(res, { record }, 'Report uploaded', 201);
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.uploadPrescription = async (req, res) => {
  try {
    if (!req.file) return sendError(res, 'No file uploaded', 400);

    sendSuccess(
      res,
      {
        file: {
          fileName: req.file.originalname,
          filePath: req.file.path.replace(/\\/g, '/'),
          fileType: req.file.mimetype,
        },
      },
      'Prescription uploaded',
      201
    );
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return sendError(res, 'No file uploaded', 400);

    const filePath = req.file.path.replace(/\\/g, '/');
    await User.findByIdAndUpdate(req.user._id, { avatar: filePath });

    sendSuccess(res, { avatar: filePath }, 'Avatar uploaded');
  } catch (error) {
    sendError(res, error.message);
  }
};
