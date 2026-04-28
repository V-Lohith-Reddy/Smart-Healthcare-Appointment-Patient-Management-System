import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiCalendar } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { formatDate, formatTime, getStatusColor } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const res = await api.get(`/patients/appointments${params}`);
      setAppointments(res.data.data.appointments);
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => { fetchAppointments(); }, [filter]);

  const handleCancel = async () => {
    try {
      await api.put(`/appointments/${cancelModal}/cancel`, { cancelReason });
      toast.success('Appointment cancelled');
      setCancelModal(null);
      setCancelReason('');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel');
    }
  };

  const statuses = ['', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Appointments</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              filter === s ? 'bg-sky-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : appointments.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <FiCalendar size={40} className="mx-auto mb-3" />
          <p>No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div key={appt._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">Dr. {appt.doctor?.user?.name}</p>
                  <p className="text-gray-500 text-sm">{appt.doctor?.specialization} - {appt.doctor?.department?.name}</p>
                  <p className="text-gray-600 text-sm mt-1">
                    {formatDate(appt.date)} | {formatTime(appt.startTime)} - {formatTime(appt.endTime)}
                  </p>
                  {appt.reason && <p className="text-gray-500 text-sm mt-1">Reason: {appt.reason}</p>}
                  {appt.queueNumber && <p className="text-gray-500 text-xs mt-1">Queue #{appt.queueNumber}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(appt.status)}`}>
                    {appt.status}
                  </span>
                  {['pending', 'confirmed'].includes(appt.status) && (
                    <button
                      onClick={() => setCancelModal(appt._id)}
                      className="text-red-500 text-xs hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!cancelModal} onClose={() => setCancelModal(null)} title="Cancel Appointment">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Are you sure you want to cancel this appointment?</p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Reason for cancellation (optional)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            rows={3}
          />
          <div className="flex gap-3 justify-end">
            <button onClick={() => setCancelModal(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
              Keep Appointment
            </button>
            <button onClick={handleCancel} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">
              Cancel Appointment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MyAppointments;
