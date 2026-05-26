import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-vol-bg text-vol-text overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#00E5FF] opacity-10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[#B026FF] opacity-10 rounded-full blur-[120px] pointer-events-none" />
        
        <Header />
        <main className="flex-1 overflow-y-auto p-6 z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
