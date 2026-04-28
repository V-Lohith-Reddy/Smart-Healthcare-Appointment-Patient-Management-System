import { Link, useNavigate } from 'react-router-dom';
import { FiBell, FiLogOut, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import api from '../../api/axios';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchNotifications = () => {
        api.get('/notifications').then((res) => {
          setUnreadCount(res.data.data.unreadCount);
        }).catch(() => {});
      };
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    const routes = { patient: '/patient/dashboard', doctor: '/doctor/dashboard', admin: '/admin/dashboard' };
    return routes[user.role] || '/';
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to={isAuthenticated ? getDashboardLink() : '/'} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">HC</span>
            </div>
            <span className="font-semibold text-gray-900 text-lg hidden sm:block">HealthCare</span>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <Link to={getDashboardLink()} className="text-gray-600 hover:text-sky-600 text-sm hidden sm:block">
                Dashboard
              </Link>
              <Link to="/notifications" className="relative text-gray-600 hover:text-sky-600">
                <FiBell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <FiUser size={16} />
                <span className="hidden sm:block">{user.name}</span>
                <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full capitalize">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-600" title="Logout">
                <FiLogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-gray-600 hover:text-sky-600 text-sm">Login</Link>
              <Link to="/register" className="bg-sky-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-sky-700">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
