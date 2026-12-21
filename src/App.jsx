import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PortalPage from './pages/PortalPage';
import Instrumen1Page from './pages/Instrumen1Page';
import Instrumen5Page from './pages/Instrumen5Page';
import TrackingPage from './pages/TrackingPage';
import BackendSettingsModal from './components/ui/BackendSettingsModal';

export default function App() {
  const [isBackendModalOpen, setIsBackendModalOpen] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<PortalPage onOpenBackendSettings={() => setIsBackendModalOpen(true)} />}
        />
        <Route
          path="/instrumen-1"
          element={<Instrumen1Page onOpenBackendSettings={() => setIsBackendModalOpen(true)} />}
        />
        <Route
          path="/instrumen-5"
          element={<Instrumen5Page onOpenBackendSettings={() => setIsBackendModalOpen(true)} />}
        />
        <Route
          path="/tracking"
          element={<TrackingPage onOpenBackendSettings={() => setIsBackendModalOpen(true)} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <BackendSettingsModal
        isOpen={isBackendModalOpen}
        onClose={() => setIsBackendModalOpen(false)}
      />
    </BrowserRouter>
  );
}
