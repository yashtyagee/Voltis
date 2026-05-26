import { Activity, Zap, TrendingUp, Footprints, Cpu, Battery, Brain, HeartPulse, Globe2, Lightbulb, MapPin, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useArduino } from '../context/ArduinoContext';
import { useMemo, useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { classifyActivity, predictEnergy, calculateHealthMetrics, generateCoachInsights, type ClassificationResult, type EnergyPrediction, type HealthMetrics, type CoachInsight } from '../utils/analytics';

export default function Dashboard() {
  const { isConnected, isSimulating, connect, disconnect, toggleSimulation, data, history, error } = useArduino();
  const isActive = isConnected || isSimulating;

  // Derived analytics state
  const [classification, setClassification] = useState<ClassificationResult>({ activity: 'Standing', confidence: 0, icon: '🧍' });
  const [energy, setEnergy] = useState<EnergyPrediction>({ walking: 0, running: 0, jumping: 0, current: 0, cumulative: 0 });
  const [health, setHealth] = useState<HealthMetrics>({ activityScore: 0, fatigueIndex: 20, mobilityScore: 30 });
  const [insights, setInsights] = useState<CoachInsight[]>([]);

  // Process data through analytics engine
  useEffect(() => {
    if (!data) return;
    const cls = classifyActivity(data);
    const eng = predictEnergy(data, cls.activity);
    const hlth = calculateHealthMetrics(data);
    const coach = generateCoachInsights(cls.activity, hlth, eng, data);
    setClassification(cls);
    setEnergy(eng);
    setHealth(hlth);
    setInsights(coach);
  }, [data]);

  const chartData = useMemo(() => {
    return history.slice(-30).map((d) => ({
      time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      intensity: Math.round(d.intensity * 10) / 10,
      eps: Math.round(d.eps * 10) / 10,
    }));
  }, [history]);

  const currentData = data || { eps: 0, steps: 0, intensity: 0, accelX: 0, accelY: 0, accelZ: 0 };

  const energyBarData = [
    { activity: 'Walk', energy: energy.walking, fill: '#00E5FF' },
    { activity: 'Run', energy: energy.running, fill: '#5CFFFA' },
    { activity: 'Jump', energy: energy.jumping, fill: '#B026FF' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Welcome back, Explorer</h1>
          <p className="text-vol-text-muted text-sm">Real-time motion analytics and AI-powered insights.</p>
          {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
        </div>
        <div className="flex gap-3">
          <button onClick={toggleSimulation} disabled={isConnected}
            className={`px-4 py-2 border rounded-xl font-medium transition-all flex items-center gap-2 text-sm disabled:opacity-30 ${isSimulating ? 'bg-[#B026FF]/20 border-[#B026FF]/50 text-[#B026FF]' : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/20'}`}>
            <Cpu className="w-4 h-4" />{isSimulating ? 'Stop Sim' : 'Simulate'}
          </button>
          <button onClick={isConnected ? disconnect : connect}
            className={`px-4 py-2 border rounded-xl font-medium transition-all flex items-center gap-2 text-sm ${isConnected ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-[#00E5FF]/10 border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF]/20'}`}>
            <Zap className="w-4 h-4" />{isConnected ? 'Disconnect' : 'Connect Arduino'}
          </button>
        </div>
      </div>

      {/* Row 1: Activity Classification + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Activity Classification Card */}
        <div className="lg:col-span-1 glass-panel p-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[#00E5FF]/5 to-transparent pointer-events-none" />
          <p className="text-xs font-bold uppercase tracking-widest text-vol-text-muted mb-3 relative z-10">Current Activity</p>
          <AnimatePresence mode="wait">
            <motion.div key={classification.activity} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className="relative z-10">
              <div className="text-5xl mb-2">{classification.icon}</div>
              <h3 className="text-xl font-display font-bold text-white">{classification.activity}</h3>
            </motion.div>
          </AnimatePresence>
          <div className="mt-3 flex items-center gap-2 relative z-10">
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden max-w-[100px]">
              <motion.div className="h-full bg-[#00E5FF] rounded-full" animate={{ width: `${classification.confidence}%` }} transition={{ type: 'spring', stiffness: 200, damping: 20 }} />
            </div>
            <span className="text-xs font-mono text-[#00E5FF] font-bold">{classification.confidence}%</span>
          </div>
        </div>

        {/* Stat Cards */}
        <StatCard title="Energy Potential" value={Math.round(currentData.eps)} unit="EPS" icon={Zap} color="#00E5FF" />
        <StatCard title="Daily Steps" value={Math.round(currentData.steps)} unit="steps" icon={Footprints} color="#5CFFFA" />
        <StatCard title="Motion Intensity" value={Math.round(currentData.intensity)} unit="%" icon={Activity} color="#B026FF" />
        <StatCard title="Cumulative Energy" value={energy.cumulative.toFixed(1)} unit="mJ" icon={Battery} color="#FFD93D" />
      </div>

      {/* Row 2: Chart + Health Metrics + Energy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Chart */}
        <div className="lg:col-span-5 glass-panel p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold">Motion Tracking</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[#00E5FF] animate-pulse shadow-[0_0_6px_#00E5FF]' : 'bg-gray-600'}`} />
              <span className="text-vol-text-muted">{isActive ? 'Live' : 'Standby'}</span>
            </div>
          </div>
          <div className="w-full h-52">
            {isActive && chartData.length > 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={10} tickMargin={8} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickMargin={8} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(3,3,3,0.95)', border: '1px solid rgba(0,229,255,0.3)', borderRadius: '10px' }} itemStyle={{ color: '#fff', fontSize: 12 }} labelStyle={{ color: '#8A8F98' }} />
                  <Area type="monotone" dataKey="intensity" stroke="#00E5FF" strokeWidth={2} fill="url(#ig)" dot={false} activeDot={{ r: 4, fill: '#00E5FF', stroke: '#030303', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full border border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-500">
                <Cpu className="w-6 h-6 text-gray-600" />
                <p className="text-sm">Awaiting data stream...</p>
              </div>
            )}
          </div>
        </div>

        {/* Health Metrics */}
        <div className="lg:col-span-3 glass-panel p-5">
          <div className="flex items-center gap-2 mb-5">
            <HeartPulse className="w-4 h-4 text-[#FF6B6B]" />
            <h2 className="text-base font-bold">Health Metrics</h2>
          </div>
          <div className="space-y-5">
            <CircularMetric label="Activity Score" value={health.activityScore} color="#00E5FF" />
            <CircularMetric label="Fatigue Index" value={health.fatigueIndex} color={health.fatigueIndex > 60 ? '#FF6B6B' : '#51CF66'} invert />
            <CircularMetric label="Mobility Score" value={health.mobilityScore} color="#B026FF" />
          </div>
        </div>

        {/* Energy Predictor */}
        <div className="lg:col-span-4 glass-panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <Battery className="w-4 h-4 text-[#FFD93D]" />
            <h2 className="text-base font-bold">Piezo Energy Predictor</h2>
          </div>
          <p className="text-xs text-vol-text-muted mb-4">Estimated harvestable energy if piezoelectric tiles were installed:</p>
          
          <div className="w-full h-36 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={energyBarData} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="activity" stroke="rgba(255,255,255,0.3)" fontSize={11} tickMargin={6} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickMargin={6} unit=" mJ" />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(3,3,3,0.95)', border: '1px solid rgba(255,217,61,0.3)', borderRadius: '10px' }} itemStyle={{ color: '#fff', fontSize: 12 }} labelStyle={{ color: '#8A8F98' }} />
                <Bar dataKey="energy" radius={[6, 6, 0, 0]} fill="#00E5FF">
                  {energyBarData.map((entry, idx) => (
                    <motion.rect key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.03] border border-white/5">
            <span className="text-xs text-vol-text-muted">Current Output</span>
            <span className="text-sm font-display font-bold text-[#FFD93D]">{energy.current} mJ/s</span>
          </div>
        </div>
      </div>

      {/* Row 3: AI Coach */}
      <div className="glass-panel p-5">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-4 h-4 text-[#B026FF]" />
          <h2 className="text-base font-bold">Smart AI Coach</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#B026FF]/10 border border-[#B026FF]/20 text-[#B026FF] font-bold ml-auto uppercase tracking-wider">Live</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {insights.map((insight, i) => (
              <motion.div
                key={insight.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.05 }}
                className={`p-4 rounded-xl border transition-colors ${
                  insight.type === 'warning' ? 'bg-red-500/5 border-red-500/15 hover:border-red-500/30' :
                  insight.type === 'achievement' ? 'bg-[#00E5FF]/5 border-[#00E5FF]/15 hover:border-[#00E5FF]/30' :
                  insight.type === 'suggestion' ? 'bg-[#B026FF]/5 border-[#B026FF]/15 hover:border-[#B026FF]/30' :
                  'bg-white/[0.03] border-white/5 hover:border-white/15'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{insight.icon}</span>
                  <h4 className="text-sm font-bold text-white">{insight.title}</h4>
                </div>
                <p className="text-xs text-vol-text-muted leading-relaxed">{insight.message}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Row 4: City Impact Simulation */}
      <CityImpact energyRate={energy.current} />
    </div>
  );
}

function CityImpact({ energyRate }: { energyRate: number }) {
  // Assume a base minimum so it doesn't drop to 0 when sitting
  const baseRate = Math.max(80, energyRate);
  
  // If 10,000 users were doing this for 2 hours a day
  // Total kWh/month = baseRate * 0.6
  const kwhPerMonth = Math.round(baseRate * 0.6);
  const ledBulbs = Math.round(kwhPerMonth / 7.2);
  const streetLights = Math.round(kwhPerMonth / 36);
  const homes = Math.round(kwhPerMonth / 30);

  return (
    <div className="glass-panel p-6 relative overflow-hidden mt-6">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#00E5FF] opacity-10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/4" />
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2 rounded-lg bg-[#00E5FF]/10 border border-[#00E5FF]/20">
          <Globe2 className="w-5 h-5 text-[#00E5FF]" />
        </div>
        <div>
          <h2 className="text-xl font-bold">City Impact Simulation <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-white/10 text-gray-300 uppercase tracking-wider font-bold align-middle">10,000 Users</span></h2>
          <p className="text-sm text-vol-text-muted">Potential monthly harvest if a small town moved like you today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
        <div className="md:col-span-1 p-5 rounded-xl bg-gradient-to-br from-[#00E5FF]/10 to-transparent border border-[#00E5FF]/20 flex flex-col justify-center text-center">
          <p className="text-xs uppercase tracking-widest text-[#00E5FF] font-bold mb-2">Monthly Potential</p>
          <div className="text-4xl font-display font-black text-white">{kwhPerMonth.toLocaleString()}<span className="text-lg text-vol-text-muted ml-1 font-sans font-medium">kWh</span></div>
        </div>

        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ImpactMetric icon={Lightbulb} value={ledBulbs} label="LED Bulbs" sub="powered for a month" color="#FFD93D" />
          <ImpactMetric icon={MapPin} value={streetLights} label="Street Lights" sub="powered every night" color="#5CFFFA" />
          <ImpactMetric icon={Home} value={homes} label="Homes" sub="powered for a full day" color="#B026FF" />
        </div>
      </div>
    </div>
  );
}

function ImpactMetric({ icon: Icon, value, label, sub, color }: any) {
  return (
    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex flex-col items-center text-center hover:border-white/10 transition-colors">
      <Icon className="w-6 h-6 mb-3" style={{ color }} />
      <div className="text-2xl font-display font-bold text-white mb-1">{value.toLocaleString()}</div>
      <div className="text-sm font-bold" style={{ color }}>{label}</div>
      <div className="text-xs text-vol-text-muted mt-1">{sub}</div>
    </div>
  );
}

function StatCard({ title, value, unit, icon: Icon, color }: any) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }} className="glass-panel p-5 relative overflow-hidden group cursor-default">
      <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full blur-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" style={{ backgroundColor: color }} />
      <p className="text-vol-text-muted text-xs font-semibold uppercase tracking-wider mb-2">{title}</p>
      <div className="flex items-baseline gap-1">
        <h3 className="text-2xl font-display font-bold" style={{ color }}>{typeof value === 'number' ? value.toLocaleString() : value}</h3>
        <span className="text-vol-text-muted text-xs font-medium">{unit}</span>
      </div>
    </motion.div>
  );
}

function CircularMetric({ label, value, color, invert }: { label: string; value: number; color: string; invert?: boolean }) {
  const displayValue = Math.round(value);
  const circumference = 2 * Math.PI * 24;
  const offset = circumference - (displayValue / 100) * circumference;

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-14 h-14 flex-shrink-0">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="24" stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="none" />
          <motion.circle
            cx="28" cy="28" r="24" stroke={color} strokeWidth="4" fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: offset }}
            transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold font-mono" style={{ color }}>{displayValue}</span>
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-vol-text-muted">{invert ? (displayValue > 60 ? 'High — rest needed' : 'Low — good') : (displayValue > 70 ? 'Excellent' : displayValue > 40 ? 'Moderate' : 'Low')}</p>
      </div>
    </div>
  );
}
