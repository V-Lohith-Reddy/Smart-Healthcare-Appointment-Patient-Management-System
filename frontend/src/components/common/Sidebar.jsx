import { NavLink } from 'react-router-dom';
import {
  FiHome, FiCalendar, FiSearch, FiFileText, FiUpload, FiUser,
  FiClock, FiSettings, FiUsers, FiGrid, FiBarChart2, FiFile,
} from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';

const Sidebar = () => {
  const { user } = useAuth();

  const patientLinks = [
    { to: '/patient/dashboard', icon: FiHome, label: 'Dashboard' },
    { to: '/patient/find-doctors', icon: FiSearch, label: 'Find Doctors' },
    { to: '/patient/appointments', icon: FiCalendar, label: 'My Appointments' },
    { to: '/patient/records', icon: FiFileText, label: 'Health Records' },
    { to: '/patient/upload', icon: FiUpload, label: 'Upload Reports' },
    { to: '/patient/profile', icon: FiUser, label: 'Profile' },
  ];

  const doctorLinks = [
    { to: '/doctor/dashboard', icon: FiHome, label: 'Dashboard' },
    { to: '/doctor/schedule', icon: FiCalendar, label: 'Daily Schedule' },
    { to: '/doctor/appointments', icon: FiClock, label: 'Appointments' },
    { to: '/doctor/slots', icon: FiSettings, label: 'Manage Slots' },
    { to: '/doctor/profile', icon: FiUser, label: 'Profile' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: FiHome, label: 'Dashboard' },
    { to: '/admin/doctors', icon: FiUsers, label: 'Manage Doctors' },
    { to: '/admin/patients', icon: FiUsers, label: 'Manage Patients' },
    { to: '/admin/departments', icon: FiGrid, label: 'Departments' },
    { to: '/admin/appointments', icon: FiCalendar, label: 'Appointments' },
    { to: '/admin/reports', icon: FiBarChart2, label: 'Reports' },
  ];

  const links = user?.role === 'doctor' ? doctorLinks : user?.role === 'admin' ? adminLinks : patientLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] hidden lg:block">
      <nav className="p-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-sky-50 text-sky-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
