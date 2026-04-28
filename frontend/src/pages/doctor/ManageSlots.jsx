import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiLock, FiUnlock } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTime } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const ManageSlots = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [genForm, setGenForm] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    startHour: 9,
    endHour: 17,
  });

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/doctors/slots?date=${date}`);
      setSlots(res.data.data.slots);
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => { fetchSlots(); }, [date]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!genForm.endDate) return toast.error('Please select end date');
    setGenerating(true);
    try {
      const res = await api.post('/doctors/slots/generate', genForm);
      toast.success(`${res.data.data.count} slots generated`);
      fetchSlots();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate slots');
    }
    setGenerating(false);
  };

  const toggleBlock = async (slot) => {
    try {
      if (slot.isBlocked) {
        await api.put(`/doctors/slots/${slot._id}/unblock`);
        toast.success('Slot unblocked');
      } else {
        await api.put(`/doctors/slots/${slot._id}/block`);
        toast.success('Slot blocked');
      }
      fetchSlots();
    } catch (err) {
      toast.error('Failed to update slot');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Slots</h1>

      {/* Generate Slots */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Generate Slots</h3>
        <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Start Date</label>
            <input type="date" value={genForm.startDate} onChange={(e) => setGenForm({ ...genForm, startDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">End Date</label>
            <input type="date" value={genForm.endDate} onChange={(e) => setGenForm({ ...genForm, endDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Start Hour</label>
            <input type="number" min={0} max={23} value={genForm.startHour} onChange={(e) => setGenForm({ ...genForm, startHour: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">End Hour</label>
            <input type="number" min={1} max={24} value={genForm.endHour} onChange={(e) => setGenForm({ ...genForm, endHour: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <button type="submit" disabled={generating}
            className="bg-sky-600 text-white py-2 rounded-lg text-sm hover:bg-sky-700 disabled:opacity-50">
            {generating ? 'Generating...' : 'Generate'}
          </button>
        </form>
      </div>

      {/* View Slots */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-900">Slots for Date</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        </div>

        {loading ? <LoadingSpinner /> : slots.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No slots for this date. Generate slots above.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {slots.map((slot) => (
              <div key={slot._id}
                className={`p-3 rounded-lg text-center text-sm border ${
                  slot.isBooked ? 'bg-red-50 border-red-200 text-red-600' :
                  slot.isBlocked ? 'bg-gray-100 border-gray-300 text-gray-500' :
                  'bg-green-50 border-green-200 text-green-700'
                }`}
              >
                <p className="font-medium">{formatTime(slot.startTime)}</p>
                <p className="text-xs">{slot.isBooked ? 'Booked' : slot.isBlocked ? 'Blocked' : 'Available'}</p>
                {!slot.isBooked && (
                  <button onClick={() => toggleBlock(slot)} className="mt-1 text-xs underline">
                    {slot.isBlocked ? <FiUnlock size={12} className="inline" /> : <FiLock size={12} className="inline" />}
                    {slot.isBlocked ? ' Unblock' : ' Block'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageSlots;
