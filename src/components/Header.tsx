import { motion } from 'framer-motion';
import { Bell, Search, User } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-20 flex items-center justify-between px-8 z-10">
      <div className="flex-1">
        <div className="relative w-64 group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-vol-text-muted group-focus-within:text-vol-accent transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-white/10 rounded-xl leading-5 bg-white/5 text-gray-300 placeholder-vol-text-muted focus:outline-none focus:bg-white/10 focus:border-vol-accent/50 transition-all sm:text-sm backdrop-blur-md font-sans"
            placeholder="Search analytics..."
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
        >
          <Bell className="w-5 h-5 text-gray-300" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-vol-secondary rounded-full border-2 border-vol-bg"></span>
        </motion.button>
        
        <div className="h-8 w-px bg-white/10 mx-2"></div>
        
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="text-right hidden md:block">
            <div className="text-sm font-bold text-white group-hover:text-vol-accent transition-colors font-display">Explorer_01</div>
            <div className="text-xs text-vol-text-muted">Level 12 • 4,200 EPS</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-vol-accent to-vol-secondary flex items-center justify-center border-2 border-transparent group-hover:border-vol-accent transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)]">
            <User className="w-5 h-5 text-black" />
          </div>
        </div>
      </div>
    </header>
  );
}
