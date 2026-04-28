import { useState } from 'react';
import api from '../../api/axios';
import { FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';

const UploadReports = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title || 'Lab Report');
    formData.append('description', description);

    setUploading(true);
    try {
      await api.post('/upload/report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Report uploaded successfully!');
      setFile(null);
      setTitle('');
      setDescription('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    }
    setUploading(false);
  };

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Upload Reports</h1>

      <form onSubmit={handleUpload} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Report Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Blood Test Report"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
            rows={3}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF, JPG, PNG - Max 5MB)</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <FiUpload size={24} className="mx-auto text-gray-400 mb-2" />
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setFile(e.target.files[0])}
              className="text-sm"
            />
            {file && <p className="text-sm text-gray-600 mt-2">{file.name}</p>}
          </div>
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-sky-600 text-white py-2.5 rounded-lg font-medium hover:bg-sky-700 disabled:opacity-50 transition"
        >
          {uploading ? 'Uploading...' : 'Upload Report'}
        </button>
      </form>
    </div>
  );
};

export default UploadReports;
