const Department = require('../models/Department');
const { sendSuccess, sendError } = require('../utils/apiResponse');

exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true }).populate({
      path: 'headDoctor',
      populate: { path: 'user', select: 'name' },
    });
    sendSuccess(res, { departments });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.createDepartment = async (req, res) => {
  try {
    const { name, description, headDoctor } = req.body;
    const department = await Department.create({ name, description, headDoctor });
    sendSuccess(res, { department }, 'Department created', 201);
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!department) return sendError(res, 'Department not found', 404);
    sendSuccess(res, { department }, 'Department updated');
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!department) return sendError(res, 'Department not found', 404);
    sendSuccess(res, null, 'Department deactivated');
  } catch (error) {
    sendError(res, error.message);
  }
};
