import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { FiCheck, FiX, FiFileText } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTime, getStatusColor } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const DailySchedule = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/doctors/schedule?date=${date}`);
      setAppointments(res.data.data.appointments);
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => { fetchSchedule(); }, [date]);

  const handleAccept = async (id) => {
    try {
      await api.put(`/appointments/${id}/accept`);
      toast.success('Appointment accepted');
      fetchSchedule();
    } catch (err) { toast.error('Failed to accept'); }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/appointments/${id}/reject`, { reason: 'Schedule conflict' });
      toast.success('Appointment rejected');
      fetchSchedule();
    } catch (err) { toast.error('Failed to reject'); }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/appointments/${id}/complete`, { notes: '' });
      toast.success('Appointment marked as completed');
      fetchSchedule();
    } catch (err) { toast.error('Failed to complete'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Daily Schedule</h1>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
        />
      </div>

      {loading ? <LoadingSpinner /> : appointments.length === 0 ? (
        <p className="text-gray-400 text-center py-12">No appointments for this date</p>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div key={appt._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900">{appt.patient?.user?.name}</p>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(appt.status)}`}>
                      {appt.status}
                    </span>
                    {appt.queueNumber && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        Queue #{appt.queueNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-500 text-sm">{formatTime(appt.startTime)} - {formatTime(appt.endTime)}</p>
                  {appt.reason && <p className="text-gray-600 text-sm mt-1">Reason: {appt.reason}</p>}
                </div>
                <div className="flex gap-2">
                  {appt.status === 'pending' && (
                    <>
                      <button onClick={() => handleAccept(appt._id)} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100" title="Accept">
                        <FiCheck size={16} />
                      </button>
                      <button onClick={() => handleReject(appt._id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="Reject">
                        <FiX size={16} />
                      </button>
                    </>
                  )}
                  {appt.status === 'confirmed' && (
                    <>
                      <button onClick={() => handleComplete(appt._id)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="Complete">
                        <FiCheck size={16} />
                      </button>
                      <button onClick={() => navigate(`/doctor/diagnosis/${appt._id}`)} className="p-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100" title="Add Diagnosis">
                        <FiFileText size={16} />
                      </button>
                    </>
                  )}
                  {appt.patient && (
                    <button onClick={() => navigate(`/doctor/patients/${appt.patient._id}`)} className="p-2 bg-sky-50 text-sky-600 rounded-lg hover:bg-sky-100 text-xs">
                      Records
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DailySchedule;
