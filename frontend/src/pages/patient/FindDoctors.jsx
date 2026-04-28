import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiSearch, FiUser, FiMapPin } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const FindDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', specialization: '', department: '' });

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data.data.departments)).catch(() => {});
    searchDoctors();
  }, []);

  const searchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.name) params.set('name', filters.name);
      if (filters.specialization) params.set('specialization', filters.specialization);
      if (filters.department) params.set('department', filters.department);

      const res = await api.get(`/patients/doctors?${params}`);
      setDoctors(res.data.data.doctors);
    } catch (err) {}
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchDoctors();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Find Doctors</h1>

      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Doctor name..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
          />
          <input
            type="text"
            placeholder="Specialization..."
            value={filters.specialization}
            onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
          />
          <select
            value={filters.department}
            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
          <button type="submit" className="bg-sky-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-sky-700 flex items-center justify-center gap-2">
            <FiSearch size={16} /> Search
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : doctors.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <FiUser size={40} className="mx-auto mb-3" />
          <p>No doctors found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((doc) => (
            <div key={doc._id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center">
                  <FiUser className="text-sky-600" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Dr. {doc.user?.name}</h3>
                  <p className="text-sky-600 text-sm">{doc.specialization}</p>
                </div>
              </div>
              <div className="space-y-1 text-sm text-gray-500 mb-4">
                <p>{doc.department?.name}</p>
                <p>{doc.experience} years experience</p>
                <p className="font-medium text-gray-900">Fee: ${doc.consultationFee}</p>
              </div>
              <Link
                to={`/patient/book/${doc._id}`}
                className="block text-center bg-sky-600 text-white py-2 rounded-lg text-sm hover:bg-sky-700 transition"
              >
                Book Appointment
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FindDoctors;
