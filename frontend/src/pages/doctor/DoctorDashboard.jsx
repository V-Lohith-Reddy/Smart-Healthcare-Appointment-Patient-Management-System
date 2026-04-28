import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiCalendar, FiClock, FiUsers, FiCheckCircle } from 'react-icons/fi';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, getStatusColor } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/doctors/appointments?limit=20')
      .then((res) => setAppointments(res.data.data.appointments))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const today = new Date().toDateString();
  const todayAppts = appointments.filter((a) => new Date(a.date).toDateString() === today);
  const pending = appointments.filter((a) => a.status === 'pending');
  const completed = appointments.filter((a) => a.status === 'completed');

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Welcome, Dr. {user?.name}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Today's Appointments" value={todayAppts.length} icon={FiCalendar} color="sky" />
        <StatsCard title="Pending Requests" value={pending.length} icon={FiClock} color="orange" />
        <StatsCard title="Total Patients" value={new Set(appointments.map((a) => a.patient?._id)).size} icon={FiUsers} color="purple" />
        <StatsCard title="Completed" value={completed.length} icon={FiCheckCircle} color="green" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Today's Schedule</h2>
          <Link to="/doctor/schedule" className="text-sky-600 text-sm hover:underline">View Full Schedule</Link>
        </div>
        {todayAppts.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No appointments today</p>
        ) : (
          <div className="space-y-3">
            {todayAppts.map((appt) => (
              <div key={appt._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{appt.patient?.user?.name}</p>
                  <p className="text-gray-500 text-xs">{formatTime(appt.startTime)} - {formatTime(appt.endTime)}</p>
                  {appt.reason && <p className="text-gray-400 text-xs">{appt.reason}</p>}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appt.status)}`}>
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
