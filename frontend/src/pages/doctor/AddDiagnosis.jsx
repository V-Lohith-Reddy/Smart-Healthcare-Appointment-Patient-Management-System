import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AddDiagnosis = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    type: 'diagnosis',
    title: '',
    diagnosis: '',
    description: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '' }],
    vitalSigns: { bloodPressure: '', heartRate: '', temperature: '', weight: '' },
  });

  useEffect(() => {
    api.get(`/doctors/appointments/${appointmentId}`)
      .then((res) => setAppointment(res.data.data.appointment))
      .catch(() => toast.error('Appointment not found'))
      .finally(() => setLoading(false));
  }, [appointmentId]);

  const addMedication = () => {
    setForm({ ...form, medications: [...form.medications, { name: '', dosage: '', frequency: '', duration: '' }] });
  };

  const updateMedication = (index, field, value) => {
    const meds = [...form.medications];
    meds[index][field] = value;
    setForm({ ...form, medications: meds });
  };

  const removeMedication = (index) => {
    setForm({ ...form, medications: form.medications.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) return toast.error('Title is required');
    setSaving(true);
    try {
      await api.post('/doctors/records', {
        ...form,
        patientId: appointment.patient._id,
        appointmentId,
        medications: form.medications.filter((m) => m.name),
      });
      toast.success('Medical record created!');
      navigate('/doctor/schedule');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save record');
    }
    setSaving(false);
  };

  if (loading) return <LoadingSpinner />;
  if (!appointment) return <p className="text-center text-gray-500 py-12">Appointment not found</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Add Diagnosis</h1>
      <p className="text-gray-500 text-sm mb-6">Patient: {appointment.patient?.user?.name}</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="diagnosis">Diagnosis</option>
                <option value="prescription">Prescription</option>
                <option value="general">General Note</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
            <textarea value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={3} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description / Notes</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" rows={2} />
          </div>
        </div>

        {/* Vital Signs */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Vital Signs</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: 'bloodPressure', label: 'Blood Pressure', placeholder: '120/80' },
              { key: 'heartRate', label: 'Heart Rate', placeholder: '72' },
              { key: 'temperature', label: 'Temperature', placeholder: '98.6' },
              { key: 'weight', label: 'Weight (kg)', placeholder: '70' },
            ].map((v) => (
              <div key={v.key}>
                <label className="block text-xs text-gray-500 mb-1">{v.label}</label>
                <input type="text" placeholder={v.placeholder}
                  value={form.vitalSigns[v.key]}
                  onChange={(e) => setForm({ ...form, vitalSigns: { ...form.vitalSigns, [v.key]: e.target.value } })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
            ))}
          </div>
        </div>

        {/* Medications */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-gray-900">Medications</h3>
            <button type="button" onClick={addMedication} className="text-sky-600 text-sm hover:underline">+ Add</button>
          </div>
          <div className="space-y-3">
            {form.medications.map((med, i) => (
              <div key={i} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                {['name', 'dosage', 'frequency', 'duration'].map((f) => (
                  <input key={f} type="text" placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                    value={med[f]} onChange={(e) => updateMedication(i, f, e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                ))}
                <button type="button" onClick={() => removeMedication(i)} className="text-red-500 text-sm py-2">Remove</button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full bg-sky-600 text-white py-3 rounded-lg font-medium hover:bg-sky-700 disabled:opacity-50 transition">
          {saving ? 'Saving...' : 'Save Medical Record'}
        </button>
      </form>
    </div>
  );
};

export default AddDiagnosis;
