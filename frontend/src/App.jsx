import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import StoreDashboard from './pages/StoreDashboard';
import SearchPage from './pages/SearchPage';

const PrivateUserRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/auth?type=user" replace />;
};
const PrivateStoreRoute = ({ children }) => {
  const { store } = useAuth();
  return store ? children : <Navigate to="/auth?type=store" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/search" element={<PrivateUserRoute><SearchPage /></PrivateUserRoute>} />
      <Route path="/dashboard" element={<PrivateUserRoute><UserDashboard /></PrivateUserRoute>} />
      <Route path="/store" element={<PrivateStoreRoute><StoreDashboard /></PrivateStoreRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#0F172A',
                color: '#F1F5F9',
                borderRadius: '10px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
                fontSize: '13px',
                boxShadow: '0 20px 25px -5px rgba(15,23,42,0.15), 0 8px 10px -6px rgba(15,23,42,0.1)',
                padding: '10px 16px',
              },
              success: { iconTheme: { primary: '#22C55E', secondary: '#0F172A' } },
              error:   { iconTheme: { primary: '#EF4444', secondary: '#0F172A' } },
            }}
          />
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
