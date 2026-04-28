import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';

const DashboardLayout = () => (
  <div className="flex">
    <Sidebar />
    <main className="flex-1 p-6 max-w-6xl">
      <Outlet />
    </main>
  </div>
);

export default DashboardLayout;
