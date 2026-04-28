import { useState, useEffect } from 'react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, getStatusColor } from '../../utils/formatDate';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      try {
        const params = filter ? `?status=${filter}` : '';
        const res = await api.get(`/doctors/appointments${params}`);
        setAppointments(res.data.data.appointments);
      } catch (err) {}
      setLoading(false);
    };
    fetchAppointments();
  }, [filter]);

  const statuses = ['', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Appointments</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize ${filter === s ? 'bg-sky-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : appointments.length === 0 ? (
        <p className="text-gray-400 text-center py-12">No appointments found</p>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div key={appt._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">{appt.patient?.user?.name}</p>
                  <p className="text-gray-500 text-sm">
                    {formatDate(appt.date)} | {formatTime(appt.startTime)} - {formatTime(appt.endTime)}
                  </p>
                  {appt.reason && <p className="text-gray-600 text-sm mt-1">Reason: {appt.reason}</p>}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(appt.status)}`}>
                  {appt.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
