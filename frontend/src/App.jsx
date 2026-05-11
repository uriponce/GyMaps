import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import MapView from './components/MapView.jsx';
import GymDetailPanel from './components/GymDetailPanel.jsx';
import Toast from './components/Toast.jsx';
import AuthModal from './components/AuthModal.jsx';
import { useGym } from './context/GymContext.jsx';

export default function App() {
  const { authOpen, setAuthOpen } = useGym();

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-ink-950 text-white">
      <Navbar />
      <div className="flex-1 flex min-h-0 relative">
        <Sidebar />
        <MapView />
        <GymDetailPanel />
      </div>
      <Toast />
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </div>
  );
}
