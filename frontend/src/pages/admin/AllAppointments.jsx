import { useState, useEffect } from 'react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatTime, getStatusColor } from '../../utils/formatDate';

const AllAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filter) params.set('status', filter);
        if (date) params.set('date', date);
        const res = await api.get(`/admin/appointments?${params}`);
        setAppointments(res.data.data.appointments);
      } catch (err) {}
      setLoading(false);
    };
    fetchAppointments();
  }, [filter, date]);

  const statuses = ['', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Appointments</h1>

      <div className="flex gap-3 mb-6 flex-wrap items-center">
        <div className="flex gap-2 flex-wrap">
          {statuses.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm capitalize ${filter === s ? 'bg-sky-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm" />
        {date && <button onClick={() => setDate('')} className="text-xs text-red-500 hover:underline">Clear date</button>}
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-3 font-medium text-gray-600">Patient</th>
                <th className="text-left p-3 font-medium text-gray-600">Doctor</th>
                <th className="text-left p-3 font-medium text-gray-600">Department</th>
                <th className="text-left p-3 font-medium text-gray-600">Date</th>
                <th className="text-left p-3 font-medium text-gray-600">Time</th>
                <th className="text-left p-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 text-gray-900">{appt.patient?.user?.name}</td>
                  <td className="p-3 text-gray-600">Dr. {appt.doctor?.user?.name}</td>
                  <td className="p-3 text-gray-600">{appt.doctor?.department?.name}</td>
                  <td className="p-3 text-gray-600">{formatDate(appt.date)}</td>
                  <td className="p-3 text-gray-600">{formatTime(appt.startTime)}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(appt.status)}`}>
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <p className="text-gray-400 text-center py-8">No appointments found</p>}
        </div>
      )}
    </div>
  );
};

export default AllAppointments;
