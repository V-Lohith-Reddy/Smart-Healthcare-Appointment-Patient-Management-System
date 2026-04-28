import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import ChatWidget from '../components/common/ChatWidget';

const MainLayout = () => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <Outlet />
    <ChatWidget />
  </div>
);

export default MainLayout;
