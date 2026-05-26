import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Dna, CalendarDays, Award, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { useArduino } from '../context/ArduinoContext';
import Logo from './Logo';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Motion DNA', path: '/dashboard/dna', icon: Dna },
  { name: 'Heatmap', path: '/dashboard/heatmap', icon: CalendarDays },
  { name: 'Achievements', path: '/dashboard/achievements', icon: Award },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();
  const { isConnected, isSimulating } = useArduino();
  const isActive = isConnected || isSimulating;

  return (
    <div className="w-64 glass-panel border-r border-white/5 flex flex-col m-4 mr-0 z-10 relative">
      <div className="p-6">
        <Logo size={32} />
      </div>

      <nav className="flex-1 px-4 space-y-1.5 mt-4">
        {navItems.map((item) => {
          const isActiveRoute = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group overflow-hidden ${
                isActiveRoute ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {isActiveRoute && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-[#00E5FF]/10 border border-[#00E5FF]/20 rounded-xl"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className={`w-5 h-5 relative z-10 transition-colors ${isActiveRoute ? 'text-[#00E5FF]' : 'group-hover:text-[#00E5FF]'}`} />
              <span className="font-medium relative z-10">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className={`p-4 rounded-xl relative overflow-hidden border ${isActive ? 'bg-gradient-to-br from-[#00E5FF]/10 to-transparent border-[#00E5FF]/20' : 'bg-white/[0.02] border-white/5'}`}>
          {isActive && <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#00E5FF] rounded-full blur-xl opacity-30" />}
          <h3 className="text-sm font-semibold text-white mb-1 relative z-10">Hardware</h3>
          <div className={`flex items-center gap-2 text-xs relative z-10 ${isConnected ? 'text-green-400' : isSimulating ? 'text-[#B026FF]' : 'text-gray-500'}`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse shadow-[0_0_6px_#22C55E]' : isSimulating ? 'bg-[#B026FF] animate-pulse shadow-[0_0_6px_#B026FF]' : 'bg-gray-600'}`} />
            {isConnected ? 'Arduino Connected' : isSimulating ? 'Simulating Data' : 'Not Connected'}
          </div>
        </div>
      </div>
    </div>
  );
}
