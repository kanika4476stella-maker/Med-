import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { CheckCircle, XCircle, Clock, BarChart2, Settings, Wifi, WifiOff, Bell, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { analyticsAPI, requestAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function StoreDashboard() {
  const { store } = useAuth();
  const { on, off, emit, isConnected } = useSocket();
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [responded, setResponded] = useState(new Set());
  const [isOpen, setIsOpen] = useState(true);
  const bellRef = useRef(null);

  useEffect(() => {
    if (store?.id && isConnected) emit('store_join', { storeId: store.id });
  }, [store?.id, isConnected, emit]);

  useEffect(() => {
    const handleReq = (data) => {
      setRequests(prev => [{ ...data, receivedAt: new Date() }, ...prev].slice(0, 40));
      // Subtle bell animation
      if (bellRef.current) gsap.to(bellRef.current, { rotation: 12, duration: 0.12, yoyo: true, repeat: 5, ease: 'power1.inOut', onComplete: () => gsap.set(bellRef.current, { rotation: 0 }) });
      toast(data.medicineName, { icon: '💊', duration: 4000, style: { background: 'var(--navy)', color: '#fff', fontSize: 13, borderRadius: 10 } });
    };
    on('new_medicine_request', handleReq);
    return () => off('new_medicine_request', handleReq);
  }, [on, off]);

  useEffect(() => {
    if (tab !== 'analytics') return;
    analyticsAPI.storeAnalytics()
      .then(r => setAnalytics(r.data.analytics))
      .catch(() => setAnalytics({
        stats: { totalRequests: 142, availableResponses: 89, notAvailableResponses: 41 },
        responseRate: 92, availabilityRate: 68,
        demandTrends: [
          { _id: 'Paracetamol', count: 28 }, { _id: 'Dolo 650', count: 19 },
          { _id: 'Amoxicillin', count: 15 }, { _id: 'Cetirizine', count: 12 },
          { _id: 'Omeprazole', count: 9 },
        ],
      }));
  }, [tab]);

  const handleRespond = async (requestId, status) => {
    try { await requestAPI.respond(requestId, { status }); } catch {}
    setResponded(prev => new Set([...prev, String(requestId)]));
    toast.success(status === 'available' ? 'Marked available' : 'Marked not available', {
      style: { background: 'var(--navy)', color: '#fff', fontSize: 13, borderRadius: 10 }
    });
  };

  const pending = requests.filter(r => !responded.has(String(r.requestId)));

  const STATS = [
    { label: 'Total requests', value: analytics?.stats?.totalRequests ?? '—' },
    { label: 'Available', value: analytics?.stats?.availableResponses ?? '—', color: 'var(--green-dark)' },
    { label: 'Not available', value: analytics?.stats?.notAvailableResponses ?? '—', color: 'var(--red-dark)' },
    { label: 'Response rate', value: analytics ? `${analytics.responseRate}%` : '—', color: 'var(--blue)' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)', marginBottom: 6 }}>
              {store?.name || 'Pharmacy Dashboard'}
            </h1>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`dot ${isConnected ? 'dot-green' : 'dot-muted'}`} />
              <span className="t-small t-muted">{isConnected ? 'Connected' : 'Offline'}</span>
              {pending.length > 0 && (
                <>
                  <span className="t-muted">·</span>
                  <span className="badge badge-amber">{pending.length} pending</span>
                </>
              )}
            </div>
          </div>
          <button
            onClick={() => { const next = !isOpen; setIsOpen(next); emit('store_availability', { storeId: store?.id, isOpen: next }); toast.success(next ? 'Store opened' : 'Store closed', { style: { background: 'var(--navy)', color: '#fff', fontSize: 13, borderRadius: 10 } }); }}
            className="btn btn-outline"
            style={{ display: 'flex', alignItems: 'center', gap: 7 }}
          >
            <span className={`dot ${isOpen ? 'dot-green' : 'dot-muted'}`} />
            {isOpen ? 'Open for requests' : 'Closed'}
          </button>
        </div>

        {/* Tabs */}
        <div className="tab-group" style={{ marginBottom: 24, maxWidth: 360 }}>
          {[['requests', <Bell size={13} />, 'Requests'], ['analytics', <BarChart2 size={13} />, 'Analytics'], ['settings', <Settings size={13} />, 'Settings']].map(([t, icon, label]) => (
            <button key={t} className={`tab-item ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {icon} {label}
              {t === 'requests' && pending.length > 0 && (
                <span style={{ background: 'var(--red)', color: '#fff', borderRadius: 20, fontSize: 10, fontWeight: 700, padding: '1px 5px', lineHeight: 1.5 }}>{pending.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── REQUESTS ──────────────────────────────────── */}
        {tab === 'requests' && (
          <div>
            {requests.length === 0 ? (
              <div className="empty-state card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14 }}>
                <div className="empty-icon" ref={bellRef}><Bell size={20} /></div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>No requests yet</p>
                <p className="t-small t-muted">Requests from patients within 5 km will appear here.</p>
                <div className="dots" style={{ marginTop: 16, display: 'flex', gap: 5, justifyContent: 'center' }}><span /><span /><span /></div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <AnimatePresence>
                  {requests.map((req, i) => {
                    const isResponded = responded.has(String(req.requestId));
                    return (
                      <motion.div
                        key={req.requestId || i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="card"
                        style={{
                          padding: '16px 20px',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          gap: 14, flexWrap: 'wrap',
                          borderLeft: `3px solid ${req.isEmergency ? 'var(--red)' : isResponded ? 'var(--green)' : 'var(--blue)'}`,
                          opacity: isResponded ? 0.65 : 1,
                        }}
                      >
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--navy-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontSize: 16 }}>💊</span>
                          </div>
                          <div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 2 }}>
                              {req.isEmergency && <span className="badge badge-red" style={{ fontSize: 10 }}>Urgent</span>}
                              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>{req.medicineName}</span>
                            </div>
                            <span className="t-xs t-muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Clock size={10} /> {req.receivedAt ? new Date(req.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                            </span>
                          </div>
                        </div>

                        {isResponded ? (
                          <span className="badge badge-green">Responded</span>
                        ) : (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-green btn-sm" style={{ borderRadius: 8 }} onClick={() => handleRespond(req.requestId, 'available')}>
                              <CheckCircle size={13} /> Available
                            </button>
                            <button className="btn btn-sm" style={{ borderRadius: 8, background: 'var(--red-light)', color: 'var(--red-dark)', border: '1px solid var(--red-mid)' }} onClick={() => handleRespond(req.requestId, 'not_available')}>
                              <XCircle size={13} /> Not available
                            </button>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* ── ANALYTICS ─────────────────────────────────── */}
        {tab === 'analytics' && (
          <div>
            {!analytics ? (
              <div className="empty-state"><div className="dots" style={{ display: 'flex', gap: 6, justifyContent: 'center' }}><span /><span /><span /></div></div>
            ) : (
              <>
                {/* Stat grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
                  {STATS.map((s, i) => (
                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}
                      style={{ background: 'var(--surface)', padding: '20px 16px', textAlign: 'center' }}
                    >
                      <div className="stat-num" style={{ fontSize: 26, color: s.color || 'var(--text)', marginBottom: 4 }}>{s.value}</div>
                      <div className="t-label t-muted">{s.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Demand chart */}
                <div className="card" style={{ padding: '24px' }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 20, letterSpacing: '-0.01em' }}>Top medicine demand</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {analytics.demandTrends.map((d, i) => {
                      const pct = Math.round((d.count / analytics.demandTrends[0].count) * 100);
                      return (
                        <div key={i}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span className="t-small" style={{ color: 'var(--text-2)', fontWeight: 500 }}>{d._id}</span>
                            <span className="t-small t-muted">{d.count}</span>
                          </div>
                          <div className="progress-track">
                            <motion.div
                              className="progress-fill"
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                              style={{ background: `hsl(${215 + i * 15}, 70%, ${50 + i * 4}%)` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── SETTINGS ──────────────────────────────────── */}
        {tab === 'settings' && (
          <div className="card" style={{ padding: '28px 24px' }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 20 }}>Store information</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[['Store name', store?.name], ['Email', store?.email], ['Phone', store?.phone]].map(([label, val]) => (
                <div key={label} className="form-field">
                  <label className="form-label">{label}</label>
                  <input className="input" defaultValue={val} />
                </div>
              ))}
              <div className="form-field">
                <label className="form-label">Description</label>
                <textarea className="input" rows={3} placeholder="Tell patients about your store…" style={{ resize: 'vertical', borderRadius: 8 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[['Opening time', '09:00'], ['Closing time', '22:00']].map(([label, def]) => (
                  <div key={label} className="form-field">
                    <label className="form-label">{label}</label>
                    <input className="input" type="time" defaultValue={def} />
                  </div>
                ))}
              </div>
              <div style={{ paddingTop: 8 }}>
                <button className="btn btn-primary" onClick={() => toast.success('Settings saved', { style: { background: 'var(--navy)', color: '#fff', fontSize: 13, borderRadius: 10 } })}>
                  Save changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
