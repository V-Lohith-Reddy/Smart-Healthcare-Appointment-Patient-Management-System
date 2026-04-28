import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
      <p className="text-gray-600 mb-6">Page not found</p>
      <Link to="/" className="bg-sky-600 text-white px-6 py-2.5 rounded-lg hover:bg-sky-700 transition">
        Go Home
      </Link>
    </div>
  </div>
);

export default NotFound;
