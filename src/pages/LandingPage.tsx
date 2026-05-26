import { useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef, useMemo, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import Logo from '../components/Logo';

/* ─────────────── Particle Field ─────────────── */
function ParticleField({ count = 200 }: { count?: number }) {
  const mesh = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15;
      spd[i] = 0.2 + Math.random() * 0.8;
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const geo = mesh.current.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      posAttr.array[i * 3 + 1] += delta * speeds[i] * 0.3;
      if (posAttr.array[i * 3 + 1] > 10) posAttr.array[i * 3 + 1] = -10;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#00E5FF" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

/* ─────────────── Interactive Water Grid ─────────────── */
function WaterGrid() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { pointer } = useThree();
  const mouseRef = useRef(new THREE.Vector2(0.5, 0.5));

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
  }), []);

  const vertexShader = `
    uniform float uTime;
    uniform vec2 uMouse;
    varying vec2 vUv;
    varying float vElev;

    void main() {
      vUv = uv;
      vec3 pos = position;
      
      float d = distance(uv, uMouse);
      // Mouse ripple
      float ripple = sin(d * 30.0 - uTime * 4.0) * 0.15 * smoothstep(0.6, 0.0, d);
      // Ambient waves
      float w1 = sin(pos.x * 1.5 + uTime * 0.7) * 0.04;
      float w2 = sin(pos.y * 2.0 + uTime * 0.9) * 0.03;
      float w3 = sin((pos.x + pos.y) * 1.0 + uTime * 0.5) * 0.05;
      
      pos.z += ripple + w1 + w2 + w3;
      vElev = ripple + w1 + w2 + w3;

      gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    varying float vElev;

    void main() {
      // Grid
      float gx = smoothstep(0.96, 1.0, fract(vUv.x * 50.0));
      float gy = smoothstep(0.96, 1.0, fract(vUv.y * 50.0));
      float grid = max(gx, gy);

      // Cyan base with purple accents
      vec3 cyan = vec3(0.0, 0.898, 1.0);
      vec3 purple = vec3(0.69, 0.15, 1.0);
      vec3 dark = vec3(0.012, 0.012, 0.012);
      
      // Elevation → glow
      float glow = smoothstep(-0.02, 0.2, vElev);
      vec3 glowColor = mix(cyan, purple, vUv.x);
      
      // Compose
      vec3 color = dark;
      color = mix(color, glowColor * 0.15, grid * 0.6);   // grid lines
      color += glowColor * glow * 0.4;                      // elevation glow
      color += glowColor * grid * glow * 0.8;               // bright grid on peaks
      
      // Fade edges
      float edgeFade = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x)
                     * smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
      
      gl_FragColor = vec4(color * edgeFade, 1.0);
    }
  `;

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    mouseRef.current.lerp(new THREE.Vector2((pointer.x + 1) / 2, (pointer.y + 1) / 2), 0.08);
    matRef.current.uniforms.uMouse.value.copy(mouseRef.current);
  });

  return (
    <mesh rotation={[-Math.PI / 2.8, 0, 0]} position={[0, -1.5, 0]}>
      <planeGeometry args={[24, 18, 200, 200]} />
      <shaderMaterial ref={matRef} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
}

/* ─────────────── Animated Counter ─────────────── */
function AnimatedNumber({ target, duration = 2 }: { target: number; duration?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const ctrl = animate(0, target, {
      duration,
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => ctrl.stop();
  }, [target, duration]);
  return <>{val.toLocaleString()}</>;
}

/* ─────────────── Main Landing ─────────────── */
export default function LandingPage() {
  const navigate = useNavigate();

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } },
  };
  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <div className="min-h-screen bg-[#030303] text-white flex flex-col relative overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 3, 7], fov: 55 }} dpr={[1, 2]}>
          <WaterGrid />
          <ParticleField />
        </Canvas>
      </div>

      {/* Radial glow overlays */}
      <div className="absolute inset-0 pointer-events-none z-[1]">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#00E5FF] opacity-[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[300px] bg-[#B026FF] opacity-[0.03] rounded-full blur-[100px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Nav */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="p-6 md:p-8 flex justify-between items-center"
        >
          <Logo size={44} />
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-7 py-2.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]/40 hover:bg-[#00E5FF]/5 transition-all font-display font-bold text-sm uppercase tracking-wider backdrop-blur-sm"
            >
              Login
            </button>
          </div>
        </motion.header>

        {/* Hero */}
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pb-20">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="max-w-5xl"
          >
            <motion.div variants={fadeUp} className="mb-8">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/5 text-[#00E5FF] text-xs font-bold tracking-[0.2em] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse shadow-[0_0_6px_#00E5FF]" />
                IoT × Motion × Energy
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-5xl sm:text-7xl md:text-[5.5rem] lg:text-[6.5rem] font-display font-black leading-[0.95] mb-8 tracking-tighter"
            >
              Track. Analyze.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#5CFFFA] to-[#B026FF]">
                Harness Energy.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base md:text-lg text-[#8A8F98] mb-14 max-w-2xl mx-auto leading-relaxed font-sans"
            >
              Voltis connects to your Arduino sensors to monitor motion patterns, calculate energy potential, and deliver AI-powered performance insights — all in real-time.
            </motion.p>

            {/* CTA */}
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/dashboard')}
                className="group relative px-10 py-4 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#00B4D8] text-black font-display font-bold text-base tracking-wide overflow-hidden transition-shadow hover:shadow-[0_0_40px_rgba(0,229,255,0.35)]"
              >
                <span className="relative z-10">Enter Dashboard →</span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#5CFFFA] to-[#00E5FF] opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.button>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-8 py-4 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/[0.03] font-display font-bold text-sm text-white/70 transition-all tracking-wide"
              >
                View Demo
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
              <StatBlock label="Data Points / Sec" value={200} />
              <div className="w-px h-10 bg-white/10 hidden md:block" />
              <StatBlock label="Sensor Accuracy" value={98} suffix="%" />
              <div className="w-px h-10 bg-white/10 hidden md:block" />
              <StatBlock label="Response Time" value={12} suffix="ms" />
            </motion.div>
          </motion.div>
        </main>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#030303] to-transparent z-[2] pointer-events-none" />
    </div>
  );
}

function StatBlock({ label, value, suffix = '' }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl md:text-3xl font-display font-bold text-white">
        <AnimatedNumber target={value} />{suffix}
      </div>
      <div className="text-xs text-[#8A8F98] mt-1 tracking-wide uppercase font-semibold">{label}</div>
    </div>
  );
}
