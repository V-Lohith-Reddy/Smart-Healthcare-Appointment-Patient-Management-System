import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { FiUser, FiClock, FiCalendar } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTime } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api.get(`/patients/doctors/${doctorId}`)
      .then((res) => setDoctor(res.data.data.doctor))
      .catch(() => toast.error('Doctor not found'))
      .finally(() => setLoading(false));
  }, [doctorId]);

  useEffect(() => {
    if (selectedDate) {
      api.get(`/patients/doctors/${doctorId}/slots?date=${selectedDate}`)
        .then((res) => setSlots(res.data.data.slots))
        .catch(() => setSlots([]));
    }
  }, [selectedDate, doctorId]);

  const handleBook = async () => {
    if (!selectedSlot) return toast.error('Please select a time slot');
    setBooking(true);
    try {
      await api.post('/appointments', { slotId: selectedSlot, reason });
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed');
    }
    setBooking(false);
  };

  if (loading) return <LoadingSpinner />;
  if (!doctor) return <p className="text-center text-gray-500 py-12">Doctor not found</p>;

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Book Appointment</h1>

      {/* Doctor Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center">
            <FiUser className="text-sky-600" size={28} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Dr. {doctor.user?.name}</h2>
            <p className="text-sky-600">{doctor.specialization}</p>
            <p className="text-gray-500 text-sm">{doctor.department?.name} - {doctor.experience} yrs experience</p>
            <p className="text-gray-900 font-medium text-sm mt-1">Consultation Fee: ${doctor.consultationFee}</p>
          </div>
        </div>
      </div>

      {/* Date Selection */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <FiCalendar /> Select Date
        </h3>
        <input
          type="date"
          min={today}
          value={selectedDate}
          onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null); }}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
        />
        {doctor.availableDays?.length > 0 && (
          <p className="text-xs text-gray-400 mt-2">Available: {doctor.availableDays.join(', ')}</p>
        )}
      </div>

      {/* Time Slots */}
      {selectedDate && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FiClock /> Available Slots
          </h3>
          {slots.length === 0 ? (
            <p className="text-gray-400 text-sm">No slots available for this date</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot._id}
                  onClick={() => setSelectedSlot(slot._id)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition ${
                    selectedSlot === slot._id
                      ? 'bg-sky-600 text-white'
                      : 'bg-gray-50 text-gray-700 hover:bg-sky-50 border border-gray-200'
                  }`}
                >
                  {formatTime(slot.startTime)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reason & Book */}
      {selectedSlot && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Reason for Visit</h3>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe your symptoms or reason..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
            rows={3}
          />
          <button
            onClick={handleBook}
            disabled={booking}
            className="mt-4 w-full bg-sky-600 text-white py-3 rounded-lg font-medium hover:bg-sky-700 disabled:opacity-50 transition"
          >
            {booking ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
