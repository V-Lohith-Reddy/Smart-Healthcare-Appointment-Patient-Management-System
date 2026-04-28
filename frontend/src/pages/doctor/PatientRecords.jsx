import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatDate';

const PatientRecords = () => {
  const { patientId } = useParams();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/doctors/patients/${patientId}/records`)
      .then((res) => setRecords(res.data.data.records))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [patientId]);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Patient Medical Records</h1>

      {records.length === 0 ? (
        <p className="text-gray-400 text-center py-12">No records found for this patient</p>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <div key={record._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">{record.title}</h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize">
                  {record.type.replace('_', ' ')}
                </span>
              </div>
              <p className="text-gray-400 text-xs">{formatDate(record.createdAt)}</p>
              {record.diagnosis && <p className="text-gray-700 text-sm mt-2">{record.diagnosis}</p>}
              {record.medications?.length > 0 && (
                <div className="mt-2">
                  {record.medications.map((med, i) => (
                    <p key={i} className="text-xs text-gray-600">{med.name} - {med.dosage} ({med.frequency})</p>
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

export default PatientRecords;
