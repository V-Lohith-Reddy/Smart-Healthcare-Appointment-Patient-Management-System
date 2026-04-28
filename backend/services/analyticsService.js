const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');

const getDashboardStats = async () => {
  const [totalPatients, totalDoctors, totalDepartments, appointmentStats] = await Promise.all([
    Patient.countDocuments(),
    Doctor.countDocuments(),
    Department.countDocuments({ isActive: true }),
    Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const statusCounts = {};
  appointmentStats.forEach((s) => {
    statusCounts[s._id] = s.count;
  });

  return {
    totalPatients,
    totalDoctors,
    totalDepartments,
    totalAppointments: Object.values(statusCounts).reduce((a, b) => a + b, 0),
    appointmentsByStatus: statusCounts,
  };
};

const getAppointmentsByDepartment = async () => {
  return Appointment.aggregate([
    {
      $lookup: {
        from: 'doctors',
        localField: 'doctor',
        foreignField: '_id',
        as: 'doctorInfo',
      },
    },
    { $unwind: '$doctorInfo' },
    {
      $lookup: {
        from: 'departments',
        localField: 'doctorInfo.department',
        foreignField: '_id',
        as: 'deptInfo',
      },
    },
    { $unwind: '$deptInfo' },
    {
      $group: {
        _id: '$deptInfo.name',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

const getDailyTrends = async (days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return Appointment.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

module.exports = { getDashboardStats, getAppointmentsByDepartment, getDailyTrends };
