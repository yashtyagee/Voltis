import { Award, Zap, Trophy, Shield, Flame, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const badges = [
  {
    icon: Zap,
    title: 'Dynamo',
    desc: 'Generated over 10,000 EPS in a single day.',
    unlocked: true,
    color: '#00E5FF',
  },
  {
    icon: Award,
    title: 'Motion Master',
    desc: 'Maintained high-intensity motion for 30 minutes straight.',
    unlocked: true,
    color: '#B026FF',
  },
  {
    icon: Shield,
    title: 'Explorer',
    desc: 'Completed your first full week of motion tracking.',
    unlocked: true,
    color: '#5CFFFA',
  },
  {
    icon: Trophy,
    title: 'Perpetual Engine',
    desc: 'Hit daily motion goals for 30 consecutive days.',
    unlocked: false,
    color: '#FFD93D',
  },
  {
    icon: Flame,
    title: 'Inferno',
    desc: 'Reached 95% motion intensity for 10 minutes.',
    unlocked: false,
    color: '#FF6B6B',
  },
  {
    icon: Target,
    title: 'Precision',
    desc: 'Maintained consistent pace with <5% variance for 1 hour.',
    unlocked: false,
    color: '#51CF66',
  },
];

export default function Achievements() {
  const unlocked = badges.filter(b => b.unlocked).length;
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold">Achievements</h1>
          <p className="text-vol-text-muted">Unlock badges based on your activity milestones.</p>
        </div>
        <div className="text-sm text-vol-text-muted font-display font-bold">
          <span className="text-[#00E5FF]">{unlocked}</span> / {badges.length} unlocked
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {badges.map((badge, i) => (
          <motion.div
            key={badge.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <BadgeCard {...badge} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function BadgeCard({ icon: Icon, title, desc, unlocked, color }: any) {
  return (
    <div className={`glass-panel p-6 relative overflow-hidden flex flex-col items-center text-center transition-all duration-300 ${!unlocked ? 'opacity-40 grayscale' : 'hover:border-white/10'}`}>
      {unlocked && (
        <div className="absolute top-0 w-full h-px" style={{ background: `linear-gradient(to right, transparent, ${color}, transparent)` }} />
      )}
      <div
        className="w-16 h-16 rounded-2xl mb-4 flex items-center justify-center"
        style={{
          backgroundColor: unlocked ? `${color}15` : 'rgba(255,255,255,0.05)',
          boxShadow: unlocked ? `0 0 30px ${color}25` : 'none',
        }}
      >
        <Icon className="w-8 h-8" style={{ color: unlocked ? color : '#555' }} />
      </div>
      <h3 className="text-lg font-display font-bold mb-1.5">{title}</h3>
      <p className="text-xs text-vol-text-muted leading-relaxed">{desc}</p>
      
      {!unlocked && (
        <div className="mt-4 px-3 py-1 rounded-full bg-white/5 text-xs font-bold text-gray-500 uppercase tracking-wider">
          Locked
        </div>
      )}
    </div>
  );
}
