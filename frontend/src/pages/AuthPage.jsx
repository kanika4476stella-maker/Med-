import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { Eye, EyeOff, User, Store, MapPin, ArrowLeft, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function AuthPage() {
  const [sp] = useSearchParams();
  const [role, setRole] = useState(sp.get('type') || 'user');
  const [mode, setMode] = useState('login');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', address:'', latitude:'', longitude:'', city:'', state:'', pincode:'', licenseNumber:'' });
  const { loginUser, loginStore, user, store } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/search'); if (store) navigate('/store'); }, [user, store]);

  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const detectLocation = () => {
    toast.loading('Detecting…', { id: 'loc' });
    navigator.geolocation?.getCurrentPosition(
      p => { setForm(prev => ({ ...prev, latitude: p.coords.latitude.toFixed(6), longitude: p.coords.longitude.toFixed(6) })); toast.success('Location set', { id: 'loc' }); },
      () => toast.error('Location unavailable', { id: 'loc' })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res;
      if (role === 'user') {
        res = mode === 'login'
          ? await authAPI.loginUser({ email: form.email, password: form.password })
          : await authAPI.registerUser({ name: form.name, email: form.email, password: form.password, phone: form.phone });
        loginUser(res.data.token, res.data.user);
        navigate('/search');
      } else {
        if (mode === 'register' && (!form.latitude || !form.longitude)) { toast.error('Detect location first'); setLoading(false); return; }
        res = mode === 'login'
          ? await authAPI.loginStore({ email: form.email, password: form.password })
          : await authAPI.registerStore(form);
        loginStore(res.data.token, res.data.store);
        navigate('/store');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { 'WebkitFontSmoothing': 'antialiased' };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Minimal header */}
      <div style={{ padding: '0 24px', borderBottom: '1px solid var(--border)', background: 'rgba(248,250,252,0.9)', backdropFilter: 'blur(16px)', height: 60, display: 'flex', alignItems: 'center' }}>
        <button onClick={() => navigate('/')} className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
          <ArrowLeft size={14} /> Back
        </button>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <div className="logo-mark"><Search size={14} color="#fff" strokeWidth={2.5} /></div>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)' }}>Medखोज</span>
        </div>
        <div style={{ width: 80 }} />  {/* spacer to center logo */}
      </div>

      {/* Form container */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          style={{ width: '100%', maxWidth: 420 }}
        >
          {/* Card */}
          <div className="card" style={{ padding: '36px 32px', boxShadow: 'var(--shadow-xl)' }}>
            {/* Role tabs */}
            <div className="tab-group" style={{ marginBottom: 28 }}>
              <button className={`tab-item ${role === 'user' ? 'active' : ''}`} onClick={() => { setRole('user'); setMode('login'); }}>
                <User size={13} strokeWidth={2.5} /> Patient
              </button>
              <button className={`tab-item ${role === 'store' ? 'active' : ''}`} onClick={() => { setRole('store'); setMode('login'); }}>
                <Store size={13} strokeWidth={2.5} /> Pharmacy
              </button>
            </div>

            {/* Heading */}
            <div style={{ marginBottom: 24 }}>
              <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 4, color: 'var(--text)' }}>
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </h1>
              <p className="t-small t-muted">
                {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
                <button
                  onClick={() => setMode(m => m === 'login' ? 'register' : 'login')}
                  style={{ background: 'none', border: 'none', color: 'var(--blue)', cursor: 'pointer', fontWeight: 600, fontSize: 13, padding: 0 }}
                >
                  {mode === 'login' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={`${role}-${mode}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                {mode === 'register' && (
                  <div className="form-field">
                    <label className="form-label">{role === 'user' ? 'Full name' : 'Pharmacy name'}</label>
                    <input className="input" name="name" placeholder={role === 'user' ? 'Jane Smith' : 'Apollo Pharmacy'} value={form.name} onChange={set} required />
                  </div>
                )}

                <div className="form-field">
                  <label className="form-label">Email</label>
                  <input className="input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={set} required />
                </div>

                <div className="form-field">
                  <label className="form-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input className="input" name="password" type={showPwd ? 'text' : 'password'} placeholder="Minimum 6 characters" value={form.password} onChange={set} required style={{ paddingRight: 40 }} />
                    <button type="button" onClick={() => setShowPwd(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-4)', display: 'flex', alignItems: 'center' }}>
                      {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && role === 'user' && (
                  <div className="form-field">
                    <label className="form-label">Phone (optional)</label>
                    <input className="input" name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={set} />
                  </div>
                )}

                {mode === 'register' && role === 'store' && (
                  <>
                    <div className="divider" />
                    <p className="t-label t-muted" style={{ marginBottom: -4 }}>Store details</p>
                    <div className="form-field">
                      <label className="form-label">Full address</label>
                      <input className="input" name="address" placeholder="123, MG Road, Bangalore" value={form.address} onChange={set} required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div className="form-field">
                        <label className="form-label">City</label>
                        <input className="input" name="city" placeholder="Bangalore" value={form.city} onChange={set} />
                      </div>
                      <div className="form-field">
                        <label className="form-label">State</label>
                        <input className="input" name="state" placeholder="Karnataka" value={form.state} onChange={set} />
                      </div>
                    </div>
                    <div className="form-field">
                      <label className="form-label">Store coordinates</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
                        <input className="input" name="latitude" placeholder="Latitude" value={form.latitude} onChange={set} required />
                        <input className="input" name="longitude" placeholder="Longitude" value={form.longitude} onChange={set} required />
                        <button type="button" onClick={detectLocation} className="btn btn-outline" style={{ padding: '10px 12px', borderRadius: 8, flexShrink: 0 }}>
                          <MapPin size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="form-field">
                      <label className="form-label">Drug License No. (optional)</label>
                      <input className="input" name="licenseNumber" placeholder="DL/2024/MH/12345" value={form.licenseNumber} onChange={set} />
                    </div>
                  </>
                )}

                <div className="divider" style={{ margin: '4px 0' }} />

                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px', borderRadius: 10, fontSize: 14 }}>
                  {loading ? <><div className="spinner" style={{ width: 14, height: 14, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Signing {mode === 'login' ? 'in' : 'up'}…</> : mode === 'login' ? 'Sign in' : 'Create account'}
                </button>
              </motion.form>
            </AnimatePresence>
          </div>

          {/* Footer note */}
          <p className="t-xs t-muted" style={{ textAlign: 'center', marginTop: 20 }}>
            Works in demo mode without a database connection.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
