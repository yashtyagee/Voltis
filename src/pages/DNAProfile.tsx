import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, MeshDistortMaterial, Sparkles, Text } from '@react-three/drei';
import { useArduino } from '../context/ArduinoContext';
import { Cpu, Zap, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { classifyActivity, predictEnergy, type ClassificationResult } from '../utils/analytics';
import { useState, useEffect } from 'react';
import * as THREE from 'three';

/* ─────────── Environment Types ─────────── */
type SceneType = 'city' | 'metro' | 'campus' | 'park';

const SCENES: { id: SceneType; label: string; icon: string }[] = [
  { id: 'city', label: 'Smart City', icon: '🏙️' },
  { id: 'metro', label: 'Metro Station', icon: '🚇' },
  { id: 'campus', label: 'Campus', icon: '🏫' },
  { id: 'park', label: 'Park', icon: '🌳' },
];

/* ─────────── Smart City Scene ─────────── */
function CityScene() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.05) * 0.1;
  });

  const buildings = useMemo(() => {
    const arr: { x: number; z: number; h: number; w: number }[] = [];
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      const radius = 6 + Math.random() * 8;
      arr.push({ x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, h: 1 + Math.random() * 5, w: 0.4 + Math.random() * 0.6 });
    }
    return arr;
  }, []);

  return (
    <group ref={groupRef}>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#080810" metalness={0.8} roughness={0.5} />
      </mesh>
      {/* Road rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.49, 0]}>
        <ringGeometry args={[4, 4.15, 64]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.49, 0]}>
        <ringGeometry args={[8, 8.1, 64]} />
        <meshBasicMaterial color="#B026FF" transparent opacity={0.2} />
      </mesh>
      {/* Buildings */}
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 0.5, b.z]}>
          <boxGeometry args={[b.w, b.h, b.w]} />
          <meshStandardMaterial color="#111122" emissive="#00E5FF" emissiveIntensity={0.05} metalness={0.9} roughness={0.3} />
          {/* Window glow */}
          <mesh position={[0, b.h * 0.3, b.w / 2 + 0.01]}>
            <planeGeometry args={[b.w * 0.7, b.h * 0.15]} />
            <meshBasicMaterial color="#00E5FF" transparent opacity={0.4 + Math.random() * 0.3} />
          </mesh>
        </mesh>
      ))}
    </group>
  );
}

/* ─────────── Metro Station Scene ─────────── */
function MetroScene() {
  const trainRef = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (trainRef.current) {
      trainRef.current.position.x = Math.sin(s.clock.elapsedTime * 0.3) * 12;
    }
  });

  return (
    <group>
      {/* Platform */}
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[20, 0.3, 6]} />
        <meshStandardMaterial color="#0A0A14" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Platform edge */}
      <mesh position={[0, -0.33, 2.9]}>
        <boxGeometry args={[20, 0.05, 0.1]} />
        <meshBasicMaterial color="#FFD93D" />
      </mesh>
      {/* Pillars */}
      {[-6, -2, 2, 6].map((x, i) => (
        <mesh key={i} position={[x, 2, -2]}>
          <cylinderGeometry args={[0.15, 0.15, 5, 8]} />
          <meshStandardMaterial color="#222" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* Ceiling */}
      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[22, 0.2, 8]} />
        <meshStandardMaterial color="#0F0F1A" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* Train */}
      <mesh ref={trainRef} position={[0, 1.5, 5]}>
        <boxGeometry args={[8, 2.5, 2]} />
        <meshStandardMaterial color="#111128" emissive="#00E5FF" emissiveIntensity={0.08} metalness={0.9} roughness={0.2} />
        {/* Train windows */}
        {[-2.5, -1, 0.5, 2].map((wx, i) => (
          <mesh key={i} position={[wx, 0.3, -1.01]}>
            <planeGeometry args={[1, 0.8]} />
            <meshBasicMaterial color="#00E5FF" transparent opacity={0.5} />
          </mesh>
        ))}
      </mesh>
      {/* LED strip */}
      <mesh position={[0, 4.3, 0]}>
        <boxGeometry args={[18, 0.05, 0.1]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

/* ─────────── Campus Scene ─────────── */
function CampusScene() {
  return (
    <group>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <circleGeometry args={[16, 64]} />
        <meshStandardMaterial color="#0A100A" metalness={0.3} roughness={0.8} />
      </mesh>
      {/* Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, 0]}>
        <planeGeometry args={[2, 20]} />
        <meshStandardMaterial color="#1A1A2E" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Main Building */}
      <mesh position={[0, 2, -6]}>
        <boxGeometry args={[8, 4, 2]} />
        <meshStandardMaterial color="#111120" emissive="#B026FF" emissiveIntensity={0.03} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Building windows */}
      {[-2.5, -0.8, 0.8, 2.5].map((wx, i) => (
        <mesh key={i} position={[wx, 2, -4.99]}>
          <planeGeometry args={[1, 1.5]} />
          <meshBasicMaterial color="#FFD93D" transparent opacity={0.3 + Math.random() * 0.2} />
        </mesh>
      ))}
      {/* Side buildings */}
      <mesh position={[-5, 1.2, -3]}>
        <boxGeometry args={[3, 2.5, 3]} />
        <meshStandardMaterial color="#111120" emissive="#00E5FF" emissiveIntensity={0.02} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[5, 1, -4]}>
        <boxGeometry args={[2.5, 2, 2.5]} />
        <meshStandardMaterial color="#111120" emissive="#00E5FF" emissiveIntensity={0.02} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Trees */}
      {[[-3, 2], [3, 1], [-6, -1], [6, 3], [4, -3]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 1.5, 6]} />
            <meshStandardMaterial color="#2A1A0A" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <coneGeometry args={[0.6, 1.5, 6]} />
            <meshStandardMaterial color="#0A3A0A" emissive="#00FF44" emissiveIntensity={0.05} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ─────────── Park Scene ─────────── */
function ParkScene() {
  return (
    <group>
      {/* Ground - grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#0A160A" metalness={0.2} roughness={0.9} />
      </mesh>
      {/* Winding path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, 0]}>
        <ringGeometry args={[2.5, 3, 64, 1, 0, Math.PI * 1.5]} />
        <meshStandardMaterial color="#1A1A1A" metalness={0.4} roughness={0.6} />
      </mesh>
      {/* Trees scattered */}
      {Array.from({ length: 15 }).map((_, i) => {
        const angle = (i / 15) * Math.PI * 2 + Math.random() * 0.5;
        const r = 5 + Math.random() * 7;
        const h = 1 + Math.random() * 1.5;
        return (
          <group key={i} position={[Math.cos(angle) * r, 0, Math.sin(angle) * r]}>
            <mesh position={[0, h * 0.4, 0]}>
              <cylinderGeometry args={[0.06, 0.08, h * 0.8, 6]} />
              <meshStandardMaterial color="#3A2A0A" roughness={0.9} />
            </mesh>
            <mesh position={[0, h, 0]}>
              <sphereGeometry args={[0.5 + Math.random() * 0.4, 8, 8]} />
              <meshStandardMaterial color="#0A2A0A" emissive="#00AA22" emissiveIntensity={0.04} roughness={0.8} />
            </mesh>
          </group>
        );
      })}
      {/* Bench */}
      <group position={[3, -0.1, 1]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[1.2, 0.08, 0.4]} />
          <meshStandardMaterial color="#4A2A0A" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.5, -0.18]}>
          <boxGeometry args={[1.2, 0.5, 0.05]} />
          <meshStandardMaterial color="#4A2A0A" roughness={0.8} />
        </mesh>
      </group>
      {/* Lamp post */}
      <group position={[-2, 0, 3]}>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 3, 6]} />
          <meshStandardMaterial color="#333" metalness={0.8} roughness={0.3} />
        </mesh>
        <pointLight position={[0, 3.2, 0]} color="#FFD93D" intensity={0.8} distance={5} />
        <mesh position={[0, 3, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial color="#FFD93D" />
        </mesh>
      </group>
    </group>
  );
}

/* ─────────── Humanoid Avatar ─────────── */
function HumanoidAvatar({ classification, isActive }: { classification: ClassificationResult; isActive: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.1;
    if (!isActive) return;

    const spd = classification.activity === 'Running' ? 8 : classification.activity === 'Walking' ? 4 : classification.activity === 'Jumping' ? 3 : 0.5;
    const amp = classification.activity === 'Running' ? 0.6 : classification.activity === 'Walking' ? 0.35 : classification.activity === 'Jumping' ? 0.2 : 0.05;
    const bob = classification.activity === 'Jumping' ? Math.abs(Math.sin(t * spd)) * 0.5 : Math.sin(t * spd * 2) * 0.05;

    groupRef.current.position.y = bob;
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = Math.sin(t * spd) * amp;
      rightArmRef.current.rotation.x = -Math.sin(t * spd) * amp;
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -Math.sin(t * spd) * amp * 0.8;
      rightLegRef.current.rotation.x = Math.sin(t * spd) * amp * 0.8;
    }
  });

  const c = isActive ? '#00E5FF' : '#555';
  const e = isActive ? '#004455' : '#111';

  return (
    <group ref={groupRef}>
      <Float speed={0.5} rotationIntensity={0.08} floatIntensity={0.2}>
        <mesh position={[0, 2.1, 0]}><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={0.5} metalness={0.7} roughness={0.3} /></mesh>
        <mesh position={[0, 1.2, 0]}><boxGeometry args={[0.7, 1.0, 0.35]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={0.3} metalness={0.6} roughness={0.3} /></mesh>
        <group ref={leftArmRef} position={[0.55, 1.5, 0]}><mesh position={[0, -0.4, 0]}><capsuleGeometry args={[0.08, 0.6, 4, 8]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={0.3} metalness={0.6} roughness={0.3} /></mesh></group>
        <group ref={rightArmRef} position={[-0.55, 1.5, 0]}><mesh position={[0, -0.4, 0]}><capsuleGeometry args={[0.08, 0.6, 4, 8]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={0.3} metalness={0.6} roughness={0.3} /></mesh></group>
        <group ref={leftLegRef} position={[0.2, 0.5, 0]}><mesh position={[0, -0.45, 0]}><capsuleGeometry args={[0.1, 0.7, 4, 8]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={0.3} metalness={0.6} roughness={0.3} /></mesh></group>
        <group ref={rightLegRef} position={[-0.2, 0.5, 0]}><mesh position={[0, -0.45, 0]}><capsuleGeometry args={[0.1, 0.7, 4, 8]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={0.3} metalness={0.6} roughness={0.3} /></mesh></group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}><ringGeometry args={[0.6, 1, 32]} /><meshBasicMaterial color="#00E5FF" transparent opacity={isActive ? 0.12 : 0.04} /></mesh>
      </Float>
      {isActive && <Sparkles count={30} scale={3} size={1.2} speed={0.4} color="#00E5FF" opacity={0.4} />}
    </group>
  );
}

/* ─────────── Scene Selector ─────────── */
function SceneRenderer({ scene }: { scene: SceneType }) {
  switch (scene) {
    case 'city': return <CityScene />;
    case 'metro': return <MetroScene />;
    case 'campus': return <CampusScene />;
    case 'park': return <ParkScene />;
  }
}

/* ─────────── Main Page ─────────── */
export default function DNAProfile() {
  const { isConnected, isSimulating, data, toggleSimulation, connect } = useArduino();
  const isActive = isConnected || isSimulating;
  const [scene, setScene] = useState<SceneType>('city');
  const [classification, setClassification] = useState<ClassificationResult>({ activity: 'Standing', confidence: 0, icon: '🧍' });
  const [energyCurrent, setEnergyCurrent] = useState(0);

  useEffect(() => {
    if (!data) return;
    const cls = classifyActivity(data);
    const eng = predictEnergy(data, cls.activity);
    setClassification(cls);
    setEnergyCurrent(eng.current);
  }, [data]);

  return (
    <div className="space-y-5 flex flex-col h-full">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-3xl font-bold">Motion DNA & Digital Twin</h1>
          <p className="text-vol-text-muted text-sm">Live 3D avatar reacting to real-time movement data.</p>
        </div>
        <div className="flex gap-3">
          {!isConnected && (
            <button onClick={toggleSimulation} className={`px-4 py-2 border rounded-xl font-medium transition-all flex items-center gap-2 text-sm ${isSimulating ? 'bg-[#B026FF]/20 border-[#B026FF]/50 text-[#B026FF]' : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/20'}`}>
              <Cpu className="w-4 h-4" />{isSimulating ? 'Stop Sim' : 'Simulate'}
            </button>
          )}
          <button onClick={connect} disabled={isConnected} className="px-4 py-2 border rounded-xl font-medium transition-all flex items-center gap-2 text-sm bg-[#00E5FF]/10 border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF]/20 disabled:opacity-40">
            <Zap className="w-4 h-4" />{isConnected ? 'Connected' : 'Connect'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 flex-1 min-h-[520px]">
        {/* Left: Stats */}
        <div className="lg:col-span-1 space-y-4">
          {/* Scene Selector */}
          <div className="glass-panel p-4">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-3.5 h-3.5 text-[#00E5FF]" />
              <h3 className="text-xs font-bold text-vol-text-muted uppercase tracking-widest">Environment</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SCENES.map(s => (
                <button key={s.id} onClick={() => setScene(s.id)}
                  className={`px-2 py-2 rounded-lg text-xs font-semibold transition-all flex flex-col items-center gap-1 ${scene === s.id ? 'bg-[#00E5FF]/15 border border-[#00E5FF]/30 text-[#00E5FF]' : 'bg-white/[0.03] border border-white/5 text-gray-400 hover:text-white hover:border-white/15'}`}
                >
                  <span className="text-lg">{s.icon}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div className="glass-panel p-5 text-center">
            <p className="text-xs font-bold text-vol-text-muted uppercase tracking-widest mb-2">Activity</p>
            <AnimatePresence mode="wait">
              <motion.div key={classification.activity} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                <div className="text-4xl mb-1">{classification.icon}</div>
                <h3 className="text-lg font-display font-bold">{classification.activity}</h3>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center gap-2 mt-2 justify-center">
              <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div className="h-full bg-[#00E5FF] rounded-full" animate={{ width: `${classification.confidence}%` }} />
              </div>
              <span className="text-xs font-mono text-[#00E5FF]">{classification.confidence}%</span>
            </div>
          </div>

          {/* Accelerometer */}
          <div className="glass-panel p-5">
            <h3 className="text-xs font-bold text-vol-text-muted uppercase tracking-widest mb-3">Accelerometer</h3>
            <div className="space-y-3">
              <AxisBar label="X" value={data?.accelX ?? 0} color="#FF6B6B" />
              <AxisBar label="Y" value={data?.accelY ?? 0} color="#51CF66" />
              <AxisBar label="Z" value={data?.accelZ ?? 0} color="#339AF0" />
            </div>
          </div>

          {/* Energy */}
          <div className="glass-panel p-5 bg-gradient-to-br from-[#00E5FF]/5 to-[#B026FF]/5">
            <h3 className="text-xs font-bold text-vol-text-muted uppercase tracking-widest mb-1">Energy Output</h3>
            <p className="text-2xl font-display font-bold text-[#FFD93D]">{energyCurrent} <span className="text-sm text-vol-text-muted">mJ/s</span></p>
          </div>
        </div>

        {/* Right: 3D */}
        <div className="lg:col-span-3 glass-panel relative overflow-hidden flex flex-col rounded-2xl border border-[#00E5FF]/10">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-xs font-bold uppercase tracking-wider">
            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#00E5FF] animate-pulse shadow-[0_0_6px_#00E5FF]' : 'bg-gray-600'}`} />
            {isActive ? 'Live Sync' : 'Standby'}
          </div>
          
          {isActive && (
            <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-xs font-bold">
              <span className="text-lg mr-1.5">{classification.icon}</span>
              <span className="text-white">{classification.activity}</span>
            </div>
          )}

          <div className="absolute bottom-4 left-4 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-xs">
            <span className="mr-1">{SCENES.find(s => s.id === scene)?.icon}</span>
            <span className="text-vol-text-muted">{SCENES.find(s => s.id === scene)?.label}</span>
          </div>

          <div className="flex-1 w-full h-full cursor-grab active:cursor-grabbing">
            <Canvas camera={{ position: [0, 3, 8], fov: 45 }} shadows>
              <ambientLight intensity={0.3} />
              <pointLight position={[5, 8, 5]} color="#00E5FF" intensity={1.5} />
              <pointLight position={[-5, 3, -5]} color="#B026FF" intensity={1} />
              <fog attach="fog" args={['#030303', 10, 25]} />
              
              <SceneRenderer scene={scene} />
              <HumanoidAvatar classification={classification} isActive={isActive} />
              
              <OrbitControls enableZoom maxDistance={14} minDistance={3} target={[0, 1.2, 0]} />
            </Canvas>
          </div>
        </div>
      </div>
    </div>
  );
}

function AxisBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = Math.min(100, (Math.abs(value) / 12) * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold w-3 text-vol-text-muted">{label}</span>
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ backgroundColor: color }} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
      </div>
      <span className="text-[10px] font-mono text-vol-text-muted w-10 text-right">{value.toFixed(2)}</span>
    </div>
  );
}
