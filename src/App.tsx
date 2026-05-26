import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ArduinoProvider } from './context/ArduinoContext';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import DNAProfile from './pages/DNAProfile';
import Heatmap from './pages/Heatmap';
import Achievements from './pages/Achievements';
import Settings from './pages/Settings';

function App() {
  return (
    <ArduinoProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dna" element={<DNAProfile />} />
            <Route path="heatmap" element={<Heatmap />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </ArduinoProvider>
  );
}

export default App;
