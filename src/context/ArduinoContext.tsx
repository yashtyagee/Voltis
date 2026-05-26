import { createContext, useContext, useState, useRef, useCallback, useEffect, type ReactNode } from 'react';

export interface SensorData {
  accelX: number;
  accelY: number;
  accelZ: number;
  intensity: number;
  steps: number;
  eps: number;
  timestamp: number;
}

interface ArduinoContextType {
  isConnected: boolean;
  isSimulating: boolean;
  error: string | null;
  data: SensorData | null;
  history: SensorData[];
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  toggleSimulation: () => void;
}

const ArduinoContext = createContext<ArduinoContextType | null>(null);

export function useArduino() {
  const ctx = useContext(ArduinoContext);
  if (!ctx) throw new Error('useArduino must be used within ArduinoProvider');
  return ctx;
}

export function ArduinoProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<SensorData | null>(null);
  const [history, setHistory] = useState<SensorData[]>([]);

  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const connectedRef = useRef(false);

  // Keep history in sync with latest data
  useEffect(() => {
    if (data) {
      setHistory(prev => {
        const next = [...prev, data];
        if (next.length > 200) return next.slice(-200);
        return next;
      });
    }
  }, [data]);

  // Simulation loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isSimulating && !isConnected) {
      interval = setInterval(() => {
        const t = Date.now() / 1000;
        const sim: SensorData = {
          accelX: Math.sin(t * 1.2) * 3 + (Math.random() - 0.5) * 0.5,
          accelY: Math.cos(t * 0.8) * 2 + (Math.random() - 0.5) * 0.5,
          accelZ: 9.8 + Math.sin(t * 2) * 0.5 + (Math.random() - 0.5) * 0.2,
          intensity: 40 + Math.sin(t * 0.5) * 20 + Math.random() * 10,
          steps: Math.floor(8400 + (t % 100) * 2),
          eps: 1200 + Math.sin(t * 0.3) * 100 + Math.random() * 30,
          timestamp: Date.now(),
        };
        setData(sim);
      }, 200); // 5 updates/sec for smooth visuals
    }
    return () => clearInterval(interval);
  }, [isSimulating, isConnected]);

  const connect = useCallback(async () => {
    try {
      if (!('serial' in navigator)) {
        throw new Error('Web Serial API not supported. Use Chrome or Edge.');
      }
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate: 115200 });
      portRef.current = port;
      connectedRef.current = true;
      setIsConnected(true);
      setIsSimulating(false);
      setError(null);
      readLoop(port);
    } catch (err: any) {
      if (err.name !== 'NotFoundError') {
        setError(err.message || 'Failed to connect');
      }
    }
  }, []);

  const disconnect = useCallback(async () => {
    connectedRef.current = false;
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
        readerRef.current = null;
      }
      if (portRef.current) {
        await portRef.current.close();
        portRef.current = null;
      }
    } catch (e) {
      // ignore cleanup errors
    }
    setIsConnected(false);
  }, []);

  const toggleSimulation = useCallback(() => {
    if (isConnected) return; // don't simulate while connected
    setIsSimulating(prev => !prev);
  }, [isConnected]);

  const readLoop = async (port: any) => {
    while (port.readable && connectedRef.current) {
      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      try {
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split('\n');
          if (lines.length > 1) {
            for (let i = 0; i < lines.length - 1; i++) {
              parseLine(lines[i].trim());
            }
            buffer = lines[lines.length - 1];
          }
        }
      } catch (error) {
        console.error('Serial read error:', error);
      } finally {
        reader.releaseLock();
      }
    }
  };

  const parseLine = (line: string) => {
    if (!line) return;
    try {
      const parts = line.split(',');
      if (parts.length >= 6) {
        const parsed: SensorData = {
          accelX: parseFloat(parts[0]),
          accelY: parseFloat(parts[1]),
          accelZ: parseFloat(parts[2]),
          intensity: parseFloat(parts[3]),
          steps: parseInt(parts[4], 10),
          eps: parseFloat(parts[5]),
          timestamp: Date.now(),
        };
        if (!isNaN(parsed.accelX) && !isNaN(parsed.intensity)) {
          setData(parsed);
        }
      }
    } catch (err) {
      console.warn('Parse error:', line, err);
    }
  };

  return (
    <ArduinoContext.Provider value={{
      isConnected,
      isSimulating,
      error,
      data,
      history,
      connect,
      disconnect,
      toggleSimulation,
    }}>
      {children}
    </ArduinoContext.Provider>
  );
}
