import { Database, Monitor, Wifi } from 'lucide-react';
import { useArduino } from '../context/ArduinoContext';

export default function Settings() {
  const { isConnected, connect, disconnect } = useArduino();

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-3xl font-bold">Settings</h1>
      <p className="text-vol-text-muted">Configure your hardware connections and application preferences.</p>
      
      <div className="space-y-6 mt-8">
        <section className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-6">
            <Monitor className="w-6 h-6 text-[#00E5FF]" />
            <h2 className="text-xl font-bold">Hardware Configuration</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 rounded-xl bg-white/[0.03]">
              <div>
                <h3 className="font-semibold text-white">Arduino Connection (Web Serial API)</h3>
                <p className="text-sm text-vol-text-muted">Connect to MPU6050 directly via USB Serial.</p>
              </div>
              <button
                onClick={isConnected ? disconnect : connect}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${isConnected ? 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20' : 'bg-[#00E5FF] hover:bg-[#5CFFFA] text-black'}`}
              >
                {isConnected ? 'Disconnect' : 'Select Port'}
              </button>
            </div>
            
            <div className="flex justify-between items-center p-4 rounded-xl bg-white/[0.03]">
              <div>
                <h3 className="font-semibold text-white">Connection Status</h3>
                <p className="text-sm text-vol-text-muted">Current state of your hardware link.</p>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${isConnected ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-gray-400 border border-white/10'}`}>
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                {isConnected ? 'Connected' : 'Disconnected'}
              </div>
            </div>

            <div className="flex justify-between items-center p-4 rounded-xl bg-white/[0.03]">
              <div>
                <h3 className="font-semibold text-white">Baud Rate</h3>
                <p className="text-sm text-vol-text-muted">Ensure this matches your Arduino sketch.</p>
              </div>
              <select className="bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00E5FF]/50 transition-colors">
                <option value="9600">9600</option>
                <option value="115200">115200</option>
              </select>
            </div>
          </div>
        </section>

        <section className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-6">
            <Database className="w-6 h-6 text-[#00E5FF]" />
            <h2 className="text-xl font-bold">Data Storage</h2>
          </div>
          
          <div className="flex justify-between items-center p-4 rounded-xl bg-white/[0.03]">
            <div>
              <h3 className="font-semibold text-white">Local Storage & IndexedDB</h3>
              <p className="text-sm text-vol-text-muted">Your motion data is saved locally in your browser.</p>
            </div>
            <button className="px-4 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-lg font-medium transition-colors">
              Clear All Data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
