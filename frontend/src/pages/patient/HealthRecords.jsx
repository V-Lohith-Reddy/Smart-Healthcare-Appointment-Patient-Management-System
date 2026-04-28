import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiFileText, FiDownload } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatDate';

const HealthRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const params = filter ? `?type=${filter}` : '';
        const res = await api.get(`/patients/records${params}`);
        setRecords(res.data.data.records);
      } catch (err) {}
      setLoading(false);
    };
    fetchRecords();
  }, [filter]);

  const types = ['', 'diagnosis', 'lab_report', 'prescription', 'surgery', 'general'];
  const typeLabels = { diagnosis: 'Diagnosis', lab_report: 'Lab Report', prescription: 'Prescription', surgery: 'Surgery', general: 'General' };
  const typeColors = {
    diagnosis: 'bg-blue-100 text-blue-700',
    lab_report: 'bg-green-100 text-green-700',
    prescription: 'bg-purple-100 text-purple-700',
    surgery: 'bg-red-100 text-red-700',
    general: 'bg-gray-100 text-gray-700',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Health Records</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {types.map((t) => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize ${filter === t ? 'bg-sky-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {t ? typeLabels[t] : 'All'}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : records.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <FiFileText size={40} className="mx-auto mb-3" />
          <p>No records found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <div key={record._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{record.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[record.type]}`}>
                      {typeLabels[record.type]}
                    </span>
                  </div>
                  {record.doctor && <p className="text-gray-500 text-sm">By Dr. {record.doctor?.user?.name}</p>}
                  <p className="text-gray-400 text-xs mt-1">{formatDate(record.createdAt)}</p>
                  {record.diagnosis && <p className="text-gray-700 text-sm mt-2">{record.diagnosis}</p>}
                  {record.description && <p className="text-gray-600 text-sm mt-1">{record.description}</p>}
                  {record.medications?.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Medications:</p>
                      <div className="space-y-1">
                        {record.medications.map((med, i) => (
                          <p key={i} className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                            {med.name} - {med.dosage} ({med.frequency}, {med.duration})
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {record.attachments?.length > 0 && (
                <div className="mt-3 flex gap-2">
                  {record.attachments.map((att, i) => (
                    <a key={i} href={`/${att.filePath}`} target="_blank" rel="noopener noreferrer"
                      className="text-sky-600 text-xs flex items-center gap-1 hover:underline">
                      <FiDownload size={12} /> {att.fileName}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HealthRecords;
