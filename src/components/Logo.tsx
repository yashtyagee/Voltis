import { motion } from 'framer-motion';

export default function Logo({ className = "", size = 40 }: { className?: string, size?: number }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <motion.svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 10 }}
      >
        <defs>
          <linearGradient id="voltisGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00E5FF" />
            <stop offset="100%" stopColor="#B026FF" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <motion.path 
          d="M50 5 L90 25 L90 75 L50 95 L10 75 L10 25 Z" 
          stroke="url(#voltisGradient)" 
          strokeWidth="6" 
          fill="rgba(0, 229, 255, 0.05)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
        
        <motion.path 
          d="M50 15 L35 45 L55 45 L50 85 L75 40 L50 40 Z" 
          fill="url(#voltisGradient)" 
          filter="url(#glow)"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
        />
      </motion.svg>
      <motion.span 
        className="font-bold tracking-tighter"
        style={{ fontSize: size * 0.7, fontFamily: "Syne, sans-serif", background: "linear-gradient(to right, #FFF, #00E5FF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        VOLTIS
      </motion.span>
    </div>
  );
}
