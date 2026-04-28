import { useState, useEffect } from 'react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const DoctorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', bio: '', consultationFee: 0, slotDuration: 30, availableDays: [],
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    api.get('/doctors/profile').then((res) => {
      const d = res.data.data.doctor;
      setProfile(d);
      setForm({
        name: d.user?.name || '', phone: d.user?.phone || '',
        bio: d.bio || '', consultationFee: d.consultationFee || 0,
        slotDuration: d.slotDuration || 30, availableDays: d.availableDays || [],
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/doctors/profile', form);
      toast.success('Profile updated!');
    } catch (err) { toast.error('Failed to update'); }
    setSaving(false);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Doctor Profile</h1>

      {profile && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm">
          <p><strong>Specialization:</strong> {profile.specialization}</p>
          <p><strong>Department:</strong> {profile.department?.name}</p>
          <p><strong>Experience:</strong> {profile.experience} years</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee ($)</label>
            <input type="number" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slot Duration (min)</label>
            <input type="number" value={form.slotDuration} onChange={(e) => setForm({ ...form, slotDuration: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={3} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Available Days</label>
          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <button key={day} type="button" onClick={() => toggleDay(day)}
                className={`px-3 py-1.5 rounded-lg text-sm ${form.availableDays.includes(day) ? 'bg-sky-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" disabled={saving}
          className="w-full bg-sky-600 text-white py-2.5 rounded-lg font-medium hover:bg-sky-700 disabled:opacity-50">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default DoctorProfile;
