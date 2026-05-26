import { motion } from 'framer-motion';
import { useMemo } from 'react';

const WEEKS = 52;
const DAYS = 7;
const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', ''];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Heatmap() {
  const days = useMemo(() => {
    return Array.from({ length: WEEKS * DAYS }).map((_, i) => {
      const isPast = i < 300;
      const intensity = isPast ? Math.random() : 0;
      let level = 0;
      if (intensity > 0.8) level = 4;
      else if (intensity > 0.55) level = 3;
      else if (intensity > 0.3) level = 2;
      else if (intensity > 0.08) level = 1;

      const date = new Date();
      date.setDate(date.getDate() - (WEEKS * DAYS - i));
      return {
        date: date.toISOString().split('T')[0],
        level,
        intensity: Math.round(intensity * 100),
      };
    });
  }, []);

  const getLevelStyle = (level: number) => {
    switch (level) {
      case 4: return { bg: 'bg-[#00E5FF]', shadow: 'shadow-[0_0_6px_rgba(0,229,255,0.6)]' };
      case 3: return { bg: 'bg-[#00E5FF]/70', shadow: '' };
      case 2: return { bg: 'bg-[#00E5FF]/40', shadow: '' };
      case 1: return { bg: 'bg-[#00E5FF]/20', shadow: '' };
      default: return { bg: 'bg-white/[0.04]', shadow: '' };
    }
  };

  // Calculate which month each week starts in
  const monthHeaders = useMemo(() => {
    const headers: { label: string; col: number }[] = [];
    let lastMonth = -1;
    for (let w = 0; w < WEEKS; w++) {
      const day = days[w * 7];
      if (day) {
        const month = new Date(day.date).getMonth();
        if (month !== lastMonth) {
          headers.push({ label: MONTH_LABELS[month], col: w });
          lastMonth = month;
        }
      }
    }
    return headers;
  }, [days]);

  const totalActivity = days.reduce((sum, d) => sum + d.intensity, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold">Activity Heatmap</h1>
          <p className="text-vol-text-muted">Your motion consistency over the last year.</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-display font-bold text-[#00E5FF]">{totalActivity.toLocaleString()}</div>
          <div className="text-xs text-vol-text-muted uppercase tracking-wider font-semibold">Total activity score</div>
        </div>
      </div>
      
      <div className="glass-panel p-8">
        {/* Month labels */}
        <div className="flex gap-1.5 mb-2 ml-10">
          {monthHeaders.map((m, i) => (
            <div
              key={i}
              className="text-xs text-vol-text-muted font-medium"
              style={{ position: 'relative', left: `${m.col * 16}px` }}
            >
              {m.label}
            </div>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-1.5 min-w-max">
            {/* Day labels */}
            <div className="flex flex-col gap-1.5 text-xs text-vol-text-muted font-medium mr-2 w-6">
              {DAY_LABELS.map((d, i) => (
                <div key={i} className="h-3.5 flex items-center">{d}</div>
              ))}
            </div>

            {/* Weeks */}
            {Array.from({ length: WEEKS }).map((_, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1.5">
                {Array.from({ length: DAYS }).map((_, dayIdx) => {
                  const day = days[weekIdx * DAYS + dayIdx];
                  if (!day) return <div key={dayIdx} className="w-3.5 h-3.5" />;
                  const style = getLevelStyle(day.level);
                  return (
                    <motion.div
                      key={dayIdx}
                      whileHover={{ scale: 1.4, zIndex: 10 }}
                      className={`w-3.5 h-3.5 rounded-[3px] ${style.bg} ${style.shadow} cursor-pointer group relative transition-colors`}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 px-3 py-1.5 bg-[#0A0A0A] border border-white/10 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                        <div className="text-[#00E5FF] font-bold">{day.intensity}% intensity</div>
                        <div className="text-vol-text-muted">{day.date}</div>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#0A0A0A]" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-end gap-2 mt-6 text-xs text-vol-text-muted">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map(l => {
            const s = getLevelStyle(l);
            return <div key={l} className={`w-3 h-3 rounded-[3px] ${s.bg} ${s.shadow}`} />;
          })}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
