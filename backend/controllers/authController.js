const User = require('../models/User');
const Patient = require('../models/Patient');
const generateToken = require('../utils/generateToken');
const { sendSuccess, sendError } = require('../utils/apiResponse');

exports.register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 'Email already registered', 400);
    }

    const user = await User.create({ name, email, password, phone, role: 'patient' });
    await Patient.create({ user: user._id });

    const token = generateToken(user._id, user.role);

    sendSuccess(
      res,
      {
        token,
        user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone },
      },
      'Registration successful',
      201
    );
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Account has been deactivated', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const token = generateToken(user._id, user.role);

    sendSuccess(res, {
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, avatar: user.avatar },
    });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = req.user;
    sendSuccess(res, { user });
  } catch (error) {
    sendError(res, error.message);
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();

    sendSuccess(res, null, 'Password changed successfully');
  } catch (error) {
    sendError(res, error.message);
  }
};
