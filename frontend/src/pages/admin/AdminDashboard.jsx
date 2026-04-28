import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiUsers, FiCalendar, FiGrid, FiActivity } from 'react-icons/fi';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then((res) => setAnalytics(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!analytics) return <p className="text-gray-400 text-center py-12">Failed to load analytics</p>;

  const { stats, byDepartment, dailyTrends } = analytics;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Patients" value={stats.totalPatients} icon={FiUsers} color="sky" />
        <StatsCard title="Total Doctors" value={stats.totalDoctors} icon={FiUsers} color="green" />
        <StatsCard title="Departments" value={stats.totalDepartments} icon={FiGrid} color="purple" />
        <StatsCard title="Total Appointments" value={stats.totalAppointments} icon={FiCalendar} color="orange" />
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {Object.entries(stats.appointmentsByStatus || {}).map(([status, count]) => (
          <div key={status} className="bg-white rounded-lg border border-gray-200 p-3 text-center">
            <p className="text-lg font-bold text-gray-900">{count}</p>
            <p className="text-xs text-gray-500 capitalize">{status}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Appointments by Department */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Appointments by Department</h3>
          {byDepartment.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={byDepartment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm">No data yet</p>}
        </div>

        {/* Daily Trends */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Daily Appointment Trends</h3>
          {dailyTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#0284c7" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm">No data yet</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
