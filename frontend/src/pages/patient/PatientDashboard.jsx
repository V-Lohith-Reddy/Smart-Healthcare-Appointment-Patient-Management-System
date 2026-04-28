import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiCalendar, FiFileText, FiSearch, FiClock } from 'react-icons/fi';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, getStatusColor } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ appointments: [], records: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptRes, recordRes] = await Promise.all([
          api.get('/patients/appointments?limit=5'),
          api.get('/patients/records?limit=5'),
        ]);
        setData({
          appointments: apptRes.data.data.appointments,
          records: recordRes.data.data.records,
        });
      } catch (err) {}
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const upcoming = data.appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Welcome, {user?.name}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Appointments" value={data.appointments.length} icon={FiCalendar} color="sky" />
        <StatsCard title="Upcoming" value={upcoming.length} icon={FiClock} color="green" />
        <StatsCard title="Health Records" value={data.records.length} icon={FiFileText} color="purple" />
        <Link to="/patient/find-doctors" className="bg-sky-600 text-white rounded-xl p-6 hover:bg-sky-700 transition flex items-center gap-3">
          <FiSearch size={24} />
          <span className="font-medium">Find a Doctor</span>
        </Link>
      </div>

      {/* Upcoming Appointments */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h2>
          <Link to="/patient/appointments" className="text-sky-600 text-sm hover:underline">View All</Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No upcoming appointments</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((appt) => (
              <div key={appt._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 text-sm">Dr. {appt.doctor?.user?.name}</p>
                  <p className="text-gray-500 text-xs">{formatDate(appt.date)} at {formatTime(appt.startTime)}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appt.status)}`}>
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Records */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Health Records</h2>
          <Link to="/patient/records" className="text-sky-600 text-sm hover:underline">View All</Link>
        </div>
        {data.records.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No health records yet</p>
        ) : (
          <div className="space-y-3">
            {data.records.slice(0, 3).map((record) => (
              <div key={record._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 text-sm">{record.title}</p>
                  <p className="text-gray-500 text-xs">{formatDate(record.createdAt)} - {record.type}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
