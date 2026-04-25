import { useNavigate, useLocation } from 'react-router-dom';
import { Activity, Search, Clock, LogOut, User, Store, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, store, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();
  const loc = useLocation();
  const isActive = (p) => loc.pathname === p;

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 8, padding: '0 24px', maxWidth: 1080, margin: '0 auto', width: '100%' }}>
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: 9, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px', borderRadius: 8, marginRight: 8 }}
        >
          <div className="logo-mark">
            <Activity size={16} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>Medखोज</span>
        </button>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 2, flex: 1 }}>
          {user && (
            <>
              <button className={`nav-link ${isActive('/search') ? 'active' : ''}`} onClick={() => navigate('/search')}>
                <Search size={13} strokeWidth={2.5} /> Search
              </button>
              <button className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>
                <Clock size={13} strokeWidth={2.5} /> History
              </button>
            </>
          )}
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Connection status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className={`dot ${isConnected ? 'dot-green' : 'dot-muted'}`} />
            <span className="t-xs t-muted" style={{ fontSize: 12 }}>{isConnected ? 'Live' : 'Demo'}</span>
          </div>

          {(user || store) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, background: 'var(--navy-100)', border: '1px solid var(--border)' }}>
                {user ? <User size={12} color="var(--text-3)" /> : <Store size={12} color="var(--text-3)" />}
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)', maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.name?.split(' ')[0] || store?.name}
                </span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ color: 'var(--text-3)' }}>
                <LogOut size={13} strokeWidth={2} /> Sign out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/auth?type=user')}>Sign in</button>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth?type=user')}>Get started</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
