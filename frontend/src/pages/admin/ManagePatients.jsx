import { useState, useEffect } from 'react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPatients(); }, []);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/patients');
      setPatients(res.data.data.patients);
    } catch (err) {}
    setLoading(false);
  };

  const toggleStatus = async (id, isActive) => {
    try {
      await api.put(`/admin/patients/${id}/status`, { isActive: !isActive });
      toast.success(`Patient ${isActive ? 'deactivated' : 'activated'}`);
      fetchPatients();
    } catch (err) { toast.error('Failed to update status'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Patients</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-3 font-medium text-gray-600">Name</th>
              <th className="text-left p-3 font-medium text-gray-600">Email</th>
              <th className="text-left p-3 font-medium text-gray-600">Phone</th>
              <th className="text-left p-3 font-medium text-gray-600">Gender</th>
              <th className="text-left p-3 font-medium text-gray-600">Blood Group</th>
              <th className="text-left p-3 font-medium text-gray-600">Status</th>
              <th className="p-3 font-medium text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p._id} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium text-gray-900">{p.user?.name}</td>
                <td className="p-3 text-gray-600">{p.user?.email}</td>
                <td className="p-3 text-gray-600">{p.user?.phone || '-'}</td>
                <td className="p-3 text-gray-600 capitalize">{p.gender || '-'}</td>
                <td className="p-3 text-gray-600">{p.bloodGroup || '-'}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.user?.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.user?.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <button onClick={() => toggleStatus(p._id, p.user?.isActive)}
                    className={`text-xs px-3 py-1 rounded-lg ${p.user?.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                    {p.user?.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManagePatients;
